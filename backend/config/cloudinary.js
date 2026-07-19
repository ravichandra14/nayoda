import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'skillsphere_attachments',
    allowed_formats: ['jpg', 'png', 'jpeg', 'pdf', 'docx', 'zip'],
    resource_type: 'auto' // Supports non-image files such as pdf, zip, docx
  }
});

export const parser = multer({ storage: storage });
export { cloudinary };
