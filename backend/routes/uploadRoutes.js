import express from 'express';
import { parser } from '../config/cloudinary.js';
import { protect } from '../middleware/authMiddleware.js';
import multer from 'multer';
import fs from 'fs';

const router = express.Router();

// Check if Cloudinary is configured with real credentials
const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloudinary_cloud_name';

let uploadMiddleware;

if (isCloudinaryConfigured) {
  uploadMiddleware = parser.single('file');
} else {
  // Setup local disk storage as a reliable fallback
  const uploadDir = 'uploads';
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
  }
  
  const diskStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${file.originalname}`);
    }
  });
  
  const localParser = multer({ storage: diskStorage });
  uploadMiddleware = localParser.single('file');
}

router.post('/', protect, (req, res, next) => {
  uploadMiddleware(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: `Upload failed: ${err.message}` });
    }
    next();
  });
}, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    // Construct local path or Cloudinary path
    const pathUrl = isCloudinaryConfigured 
      ? req.file.path 
      : `http://localhost:5000/uploads/${req.file.filename}`;

    return res.json({
      url: pathUrl,
      name: req.file.originalname,
      size: req.file.size
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;
