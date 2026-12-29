import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Category } from '../models/Category.js';
import { Discount } from '../models/Discount.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { findGridFSFileBySourceUrl, uploadBufferToGridFS } from '../services/gridfs.js';
import { getOrCreateSettings } from '../services/pricingService.js';
import { SEED_CATEGORIES, SEED_PRODUCTS } from './catalogData.js';

async function mirrorImageToGridFS(sourceUrl: string): Promise<string> {
  if (!sourceUrl || sourceUrl.startsWith('/api/files/')) return sourceUrl;

  try {
    const existing = await findGridFSFileBySourceUrl(sourceUrl);
    if (existing) {
      return `/api/files/${existing._id.toString()}`;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(sourceUrl, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) {
      return sourceUrl;
    }

    const contentType = response.headers.get('content-type') || 'image/png';
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (buffer.length < 100) return sourceUrl;

    const urlPath = new URL(sourceUrl).pathname;
    const filename = urlPath.split('/').pop() || `olivia-${Date.now()}.png`;

    const uploaded = await uploadBufferToGridFS({
      buffer,
      filename,
      contentType,
      metadata: {
        kind: 'product_image',
        sourceUrl,
      },
    });
    return uploaded.url;
  } catch {
    // Graceful fallback to original verified URL if offline or remote host times out
    return sourceUrl;
  }
}

async function seed() {
  console.log('[Olivia Seed] Connecting to MongoDB...');
  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 6000 });
  } catch (err) {
    console.error(
      `[Olivia Seed] Cannot reach MongoDB (${(err as Error).message}). Start MongoDB first (e.g., npm run db:local) or set Atlas MONGO_URI in server/.env.`
    );
    process.exit(1);
  }
  console.log('[Olivia Seed] Connected. Running non-destructive seed...');

  // 1. Ensure default global settings exist (never overwrites live settings)
  await getOrCreateSettings();

  // 2. Ensure admin user exists (never overwrites existing admin)
  const existingAdmin = await User.findOne({ email: env.adminEmail.toLowerCase() });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 10);
    await User.create({
      name: 'Olivia Owner',
      email: env.adminEmail.toLowerCase(),
      phone: '+201017865543',
      passwordHash,
      role: 'admin',
    });
    console.log(`[Olivia Seed] Created admin account: ${env.adminEmail}`);
  } else {
    console.log(`[Olivia Seed] Admin account already exists: ${existingAdmin.email}`);
  }

  // 3. Seed categories only if missing (and mirror remote seed images to GridFS if needed)
  const categoryMap = new Map<string, mongoose.Types.ObjectId>();
  for (const catData of SEED_CATEGORIES) {
    let cat = await Category.findOne({ slug: catData.slug });
    if (!cat) {
      const mirroredImage = catData.image ? await mirrorImageToGridFS(catData.image) : '';
      cat = await Category.create({
        ...catData,
        image: mirroredImage,
        isActive: true,
      });
      console.log(`[Olivia Seed] Created category: ${cat.slug}`);
    } else if (cat.image && cat.image.startsWith('https://olivia-store.net/')) {
      const mirroredImage = await mirrorImageToGridFS(cat.image);
      if (mirroredImage !== cat.image) {
        cat.image = mirroredImage;
        await cat.save();
      }
    }
    categoryMap.set(cat.slug, cat._id as mongoose.Types.ObjectId);
  }

  // 4. Seed all 35 cleaned products only if missing (and mirror remote seed images to GridFS)
  let createdProducts = 0;
  let mirroredProductCount = 0;
  for (const prodData of SEED_PRODUCTS) {
    const existing = await Product.findOne({ slug: prodData.slug });
    if (existing) {
      const hasExternalSeedImgs = existing.images.some((url) =>
        url.startsWith('https://olivia-store.net/')
      );
      if (hasExternalSeedImgs) {
        const updatedImgs = await Promise.all(
          existing.images.map((url) =>
            url.startsWith('https://olivia-store.net/') ? mirrorImageToGridFS(url) : url
          )
        );
        if (updatedImgs.some((u, i) => u !== existing.images[i])) {
          existing.images = updatedImgs;
          await existing.save();
          mirroredProductCount += 1;
        }
      }
      continue;
    }

    const categoryId = categoryMap.get(prodData.categorySlug);
    if (!categoryId) continue;

    const mirroredImages = await Promise.all(prodData.images.map((url) => mirrorImageToGridFS(url)));

    await Product.create({
      ...prodData,
      categoryId,
      images: mirroredImages,
      isActive: true,
    });
    createdProducts += 1;
  }
  console.log(
    `[Olivia Seed] Created ${createdProducts} new products; mirrored images to GridFS for ${mirroredProductCount} products.`
  );

  // 5. Seed sample active discount ONLY if no discounts exist yet
  const discountCount = await Discount.countDocuments();
  if (discountCount === 0) {
    await Discount.create({
      nameAr: 'عرض قطفة الموسم الترحيبي — خصم 10%',
      nameEn: 'Seasonal Harvest Welcome — 10% Off',
      code: 'OLIVIA10',
      type: 'percentage',
      percentageValue: 10,
      scope: 'storewide',
      minSubtotalEgp: 350,
      minSubtotalUsd: 10,
      isActive: true,
      bannerTextAr: 'خصم ترحيبي 10% على جميع أنواع العسل والمكسرات — استخدم كود OLIVIA10',
      bannerTextEn: '10% Harvest Welcome on Raw Honey & Gourmet Nuts — Use code OLIVIA10',
    });
    console.log('[Olivia Seed] Created sample welcome promo (OLIVIA10).');
  }

  console.log('[Olivia Seed] Done!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[Olivia Seed] Error:', err);
  process.exit(1);
});
