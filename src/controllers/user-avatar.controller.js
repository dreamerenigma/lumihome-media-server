import { yandexDiskService } from '../services/yandex-disk.service.js';

export const uploadUserAvatar = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, message: 'Avatar image was not provided' });
    }

    const avatar = await yandexDiskService.uploadUserAvatar({ userId: req.userId, file });

    return res.status(201).json({
      success: true,
      message: 'Avatar uploaded successfully',
      avatar: { fileName: avatar.fileName, path: avatar.path, mimeType: avatar.mimeType, size: avatar.size },
    });
  } catch (error) {
    console.error('Avatar upload error:', { message: error.message, status: error.response?.status, yandexMessage: error.response?.data?.message });

    return res.status(500).json({ success: false, message: 'Failed to upload avatar' });
  }
};

export const getUserAvatar = async (req, res) => {
  try {
    const { userId, fileName } = req.params;
    const response = await yandexDiskService.getUserAvatarStream({userId, fileName});

    res.setHeader('Content-Type', response.headers['content-type'] || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=3600');

    if (response.headers['content-length']) {
      res.setHeader('Content-Length', response.headers['content-length']);
    }

    response.data.on('error', (error) => {
      console.error('Avatar stream error:', error.message);

      if (!res.headersSent) {
        res.status(502).end();
      } else {
        res.destroy(error);
      }
    });

    response.data.pipe(res);
  } catch (error) {
    console.error('Avatar download error:', {message: error.message, status: error.response?.status, yandexMessage: error.response?.data?.message});

    if (!res.headersSent) {
      return res.status(404).json({success: false, message: 'Avatar not found'});
    }
  }
};

