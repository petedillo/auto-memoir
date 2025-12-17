const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = process.env.UPLOAD_DIR || './uploads';

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedAudioTypes = /mp3|wav|m4a|ogg/;
  const allowedImageTypes = /jpg|jpeg|png|gif|webp/;

  const extname = path.extname(file.originalname).toLowerCase().slice(1);
  const mimetype = file.mimetype.toLowerCase();

  if (file.fieldname === 'audio') {
    const isValidAudio = allowedAudioTypes.test(extname) && mimetype.startsWith('audio');
    if (isValidAudio) {
      return cb(null, true);
    }
    return cb(new Error('Invalid audio file type. Allowed: mp3, wav, m4a, ogg'));
  }

  if (file.fieldname === 'picture') {
    const isValidImage = allowedImageTypes.test(extname) && mimetype.startsWith('image');
    if (isValidImage) {
      return cb(null, true);
    }
    return cb(new Error('Invalid image file type. Allowed: jpg, jpeg, png, gif, webp'));
  }

  cb(new Error('Invalid field name'));
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800, // 50MB default
  },
  fileFilter: fileFilter
});

module.exports = upload;
