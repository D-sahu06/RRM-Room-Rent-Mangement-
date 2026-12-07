import multer from 'multer';
import path from 'path';
import fs from 'fs';

const publicUploadDir = path.join(__dirname, '../../uploads/public');
const protectedUploadDir = path.join(__dirname, '../../uploads/protected');

// Ensure directories exist
[publicUploadDir, protectedUploadDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Storage engine for public image uploads (Property / Room / Avatar / Documents)
const publicStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    let subfolder = 'general';
    if (req.baseUrl.includes('properties')) subfolder = 'properties';
    else if (req.baseUrl.includes('rooms')) subfolder = 'rooms';
    else if (req.baseUrl.includes('documents')) subfolder = 'documents';

    const targetDir = path.join(publicUploadDir, subfolder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${ext}`);
  }
});

// Image filter
const imageFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.svg'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExts.includes(ext) && file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only valid image files (.jpg, .jpeg, .png, .webp, .svg) are allowed.'));
  }
};

// Document & Image filter (for tenant ID proofs, KYC, rental agreements)
const documentFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.pdf'];
  const ext = path.extname(file.originalname).toLowerCase();
  const isValidMime = file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf';
  if (allowedExts.includes(ext) && isValidMime) {
    cb(null, true);
  } else {
    cb(new Error('Only valid image files (.jpg, .jpeg, .png, .webp) or PDF documents are allowed.'));
  }
};

export const uploadImages = multer({
  storage: publicStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB max per file
  }
});

export const uploadDocument = multer({
  storage: publicStorage,
  fileFilter: documentFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB max per file
  }
});
