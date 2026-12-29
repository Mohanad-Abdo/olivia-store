import { Router } from 'express';
import {
  AuthenticatedRequest,
  optionalAuth,
  requireAdmin,
  requireAuth,
} from '../middleware/auth.js';
import { uploadProductImages, uploadSingleMedia } from '../middleware/upload.js';
import {
  getGridFSFileById,
  openGridFSDownloadStream,
  uploadBufferToGridFS,
} from '../services/gridfs.js';

const router = Router();

router.post('/upload', requireAuth, uploadSingleMedia.single('file'), async (req: AuthenticatedRequest, res) => {
  if (!req.file || !req.user) {
    return res.status(400).json({ error: 'File upload is required.' });
  }

  const rawKind = String(req.body?.kind || 'payment_proof');
  const allowedKinds = new Set(['payment_proof', 'custom_field']);
  const kind = (allowedKinds.has(rawKind) ? rawKind : 'payment_proof') as
    | 'payment_proof'
    | 'custom_field';

  const result = await uploadBufferToGridFS({
    buffer: req.file.buffer,
    filename: req.file.originalname || `olivia-${Date.now()}`,
    contentType: req.file.mimetype,
    metadata: {
      kind,
      ownerUserId: req.user._id.toString(),
    },
  });

  return res.status(201).json(result);
});

router.post(
  '/upload-product-images',
  requireAdmin,
  uploadProductImages.array('images', 8),
  async (req: AuthenticatedRequest, res) => {
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'At least one image file is required.' });
    }

    const uploaded = await Promise.all(
      files.map((file) =>
        uploadBufferToGridFS({
          buffer: file.buffer,
          filename: file.originalname || `product-${Date.now()}`,
          contentType: file.mimetype,
          metadata: {
            kind: 'product_image',
            ownerUserId: req.user?._id.toString(),
          },
        })
      )
    );

    return res.status(201).json({ files: uploaded });
  }
);

router.get('/:id', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const file = await getGridFSFileById(req.params.id);
  if (!file) {
    return res.status(404).json({ error: 'File not found' });
  }

  const metadata = (file.metadata || {}) as {
    contentType?: string;
    kind?: string;
    ownerUserId?: string;
  };

  if (metadata.kind === 'payment_proof') {
    const isAdmin = req.user?.role === 'admin';
    const isOwner = req.user && metadata.ownerUserId === req.user._id.toString();
    if (!isAdmin && !isOwner) {
      return res.status(403).json({ error: 'Access denied' });
    }
  }

  res.setHeader('Content-Type', metadata.contentType || 'application/octet-stream');
  res.setHeader('Cache-Control', metadata.kind === 'payment_proof' ? 'private, max-age=3600' : 'public, max-age=604800');
  const stream = openGridFSDownloadStream(req.params.id);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.status(404).json({ error: 'File stream error' });
    }
  });
  stream.pipe(res);
});

export default router;
