import express from 'express';
import { parser } from '../config/cloudinary.js';
import { protect } from '../middleware/authMiddleware.js';
import multer from 'multer';
import fs from 'fs';

const router = express.Router();

const checkCloudinaryConfig = () => {
  return (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloudinary_cloud_name' &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_KEY !== 'your_cloudinary_api_key'
  );
};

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

router.post('/', protect, (req, res, next) => {
  const isCloudinary = checkCloudinaryConfig();
  
  if (isCloudinary) {
    parser.single('file')(req, res, (err) => {
      if (err) {
        console.warn('⚠️ Cloudinary upload error (falling back to local storage):', err.message);
        return localParser.single('file')(req, res, (localErr) => {
          if (localErr) {
            return res.status(400).json({ message: `Upload failed: ${localErr.message}` });
          }
          req.usedFallback = true;
          next();
        });
      }
      next();
    });
  } else {
    localParser.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ message: `Upload failed: ${err.message}` });
      }
      req.usedFallback = true;
      next();
    });
  }
}, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    let pathUrl;
    if (!req.usedFallback && (req.file.path || req.file.secure_url)) {
      pathUrl = req.file.path || req.file.secure_url;
      console.log('✅ Uploaded to Cloudinary:', pathUrl);
    } else {
      pathUrl = `http://localhost:5000/uploads/${req.file.filename}`;
      console.log('📁 Uploaded using Local Storage Fallback:', pathUrl);
    }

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
