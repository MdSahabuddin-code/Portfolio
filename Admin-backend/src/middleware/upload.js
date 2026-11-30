const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

// All uploaded media lives under Admin-backend/uploads/media so that the
// Media Library, project thumbnails, and any future resource all share the
// exact same folder structure and the same stored path convention.
const MEDIA_DIR = path.join(__dirname, '..', '..', 'uploads', 'media');

fs.mkdirSync(MEDIA_DIR, { recursive: true });

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, MEDIA_DIR),
  filename: (_req, file, callback) => {
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${uniqueSuffix}${extension}`);
  },
});

function fileFilter(_req, file, callback) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    callback(new Error('Only JPG, PNG, WEBP, GIF, or SVG images are allowed.'));
    return;
  }
  callback(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// Public-facing relative URL for a stored file, e.g. /uploads/media/xxx.jpg
function toPublicPath(filename) {
  return `/uploads/media/${filename}`;
}

module.exports = { upload, toPublicPath, MEDIA_DIR };
