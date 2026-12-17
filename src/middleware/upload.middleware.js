import multer from 'multer';
import { env } from '../config/env.js';
import { validateImageFile } from '../utils/file-validation.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: env.upload.maxFiles, fileSize: env.upload.maxFileSize * 1024 * 1024 },

  fileFilter: (req, file, callback) => {
    const validation = validateImageFile(file);

    if (!validation.valid) {
      return callback(new multer.MulterError('LIMIT_UNEXPECTED_FILE', validation.message));
    }

    callback(null, true);
  },
});

export const uploadJournalImages = upload.array('images', env.upload.maxFiles);
export const uploadAvatar = upload.single('image');
