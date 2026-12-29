import mongoose from 'mongoose';
import { GridFSBucket, ObjectId } from 'mongodb';
import { Readable } from 'stream';

const BUCKET_NAME = 'olivia_uploads';

let bucket: GridFSBucket | null = null;
let bucketDb: unknown = null;

export function getGridFSBucket(): GridFSBucket {
  if (!mongoose.connection.db) {
    throw new Error('MongoDB connection is not ready for GridFS');
  }
  if (!bucket || bucketDb !== mongoose.connection.db) {
    bucketDb = mongoose.connection.db;
    bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: BUCKET_NAME,
    });
  }
  return bucket;
}

export interface GridFSUploadInput {
  buffer: Buffer;
  filename: string;
  contentType: string;
  metadata?: {
    kind?: 'product_image' | 'category_image' | 'payment_proof' | 'custom_field';
    ownerUserId?: string;
    sourceUrl?: string;
  };
}

export interface GridFSUploadResult {
  fileId: string;
  filename: string;
  contentType: string;
  size: number;
  url: string;
}

export async function uploadBufferToGridFS(input: GridFSUploadInput): Promise<GridFSUploadResult> {
  const gfs = getGridFSBucket();
  const safeFilename = input.filename.replace(/[^\w.\-\u0600-\u06FF]+/g, '_');

  return new Promise((resolve, reject) => {
    const uploadStream = gfs.openUploadStream(safeFilename, {
      metadata: {
        contentType: input.contentType,
        ...(input.metadata || {}),
      },
    });

    const readable = Readable.from(input.buffer);
    readable
      .pipe(uploadStream)
      .on('error', (err) => reject(err))
      .on('finish', () => {
        const fileId = uploadStream.id.toString();
        resolve({
          fileId,
          filename: safeFilename,
          contentType: input.contentType,
          size: input.buffer.length,
          url: `/api/files/${fileId}`,
        });
      });
  });
}

export async function getGridFSFileById(id: string) {
  if (!ObjectId.isValid(id)) return null;
  const gfs = getGridFSBucket();
  const files = await gfs.find({ _id: new ObjectId(id) }).limit(1).toArray();
  return files[0] || null;
}

export function openGridFSDownloadStream(id: string) {
  const gfs = getGridFSBucket();
  return gfs.openDownloadStream(new ObjectId(id));
}

export async function deleteGridFSFile(id: string): Promise<void> {
  if (!ObjectId.isValid(id)) return;
  const gfs = getGridFSBucket();
  try {
    await gfs.delete(new ObjectId(id));
  } catch {
    // Ignore missing files during cleanup
  }
}

export async function findGridFSFileBySourceUrl(sourceUrl: string) {
  if (!mongoose.connection.db) return null;
  const gfs = getGridFSBucket();
  const files = await gfs.find({ 'metadata.sourceUrl': sourceUrl }).limit(1).toArray();
  return files[0] || null;
}
