
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

// Media storage directory
export const MEDIA_UPLOAD_DIR = path.join(
  process.cwd(),
  "uploads",
  "media"
);

// Create directory automatically if it doesn't exist
if (!fs.existsSync(MEDIA_UPLOAD_DIR)) {
  fs.mkdirSync(MEDIA_UPLOAD_DIR, { recursive: true });
}

// Allowed image formats
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

// Configure disk storage
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, MEDIA_UPLOAD_DIR);
  },

  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const filename = `${randomUUID()}${extension}`;

    cb(null, filename);
  },
});

// Validate uploaded files
const fileFilter: multer.Options["fileFilter"] = (
  _req,
  file,
  cb
) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid file type. Only JPEG, PNG, WEBP, GIF and AVIF images are allowed."
      )
    );
  }
};

// Create upload middleware
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per image
  },
});

export default upload;
