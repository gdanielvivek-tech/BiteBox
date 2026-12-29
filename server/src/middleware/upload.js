import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { isCloudinaryConfigured, uploadImageBuffer } from '../config/cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const allowedTypes = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (!allowedTypes.has(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, and WebP images are allowed.'));
    }
    cb(null, true);
  },
});

export const uploadSingleImage = upload.single('image');

export async function saveUploadedImage(file, req) {
  if (!file) return null;

  if (isCloudinaryConfigured) {
    const result = await uploadImageBuffer(file.buffer, 'bitebox/foods');
    return result;
  }

  // Local disk fallback
  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const safeName = `food-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const fullPath = path.join(uploadsDir, safeName);
  await fs.promises.writeFile(fullPath, file.buffer);
  const host = `${req.protocol}://${req.get('host')}`;
  return { url: `${host}/uploads/${safeName}`, publicId: safeName };
}
