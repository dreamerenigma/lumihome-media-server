const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png',' .webp'];

export const validateImageFile = (file) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return {valid: false, message: 'Unsupported image format'};
  }

  const extension = file.originalname.toLowerCase() .match(/\.[^.]+$/)?.[0];

  if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
    return { valid: false, message: 'Invalid image extension' };
  }

  return { valid: true };
};
