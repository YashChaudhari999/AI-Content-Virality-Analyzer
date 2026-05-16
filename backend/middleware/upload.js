const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// File filter — accept images and videos only
const fileFilter = (_req, file, cb) => {
  const allowedMimeTypes = [
    // Images
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/svg+xml",
    // Videos
    "video/mp4",
    "video/mpeg",
    "video/webm",
    "video/quicktime",
    "video/x-msvideo",
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Unsupported file type: ${file.mimetype}. Accepted types: JPEG, PNG, GIF, WebP, SVG, MP4, MPEG, WebM, MOV, AVI.`
      ),
      false
    );
  }
};

const maxSize = parseInt(process.env.MAX_FILE_SIZE, 10) || 50 * 1024 * 1024; // 50 MB default

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxSize },
});

/**
 * Middleware that accepts optional `video` and `image` file fields.
 * Files are stored in /uploads with unique names.
 */
const uploadFields = upload.fields([
  { name: "video", maxCount: 1 },
  { name: "image", maxCount: 1 },
]);

module.exports = uploadFields;
