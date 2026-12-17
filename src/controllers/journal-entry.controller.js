import { yandexDiskService } from '../services/yandex-disk.service.js';

export const uploadJournalEntryPhotos = async (req, res) => {
  try {
    const { journalId, entryId } = req.params;
    const files = req.files || [];

    if (files.length === 0) {
      return res.status(400).json({ success: false, message: 'No images were provided' });
    }

    const photos = await yandexDiskService.uploadJournalEntryImages({ journalId, entryId, files });
    const missingPublicUrl = photos.some(photo => !photo.publicUrl);

    if (missingPublicUrl) {
      return res.status(502).json({ success: false, message: 'Images uploaded, but public URLs were not returned' });
    }

    return res.status(201).json({
      success: true,
      message: 'Images uploaded successfully',
      photos: photos.map(photo => ({
        name: photo.name,
        path: photo.path,
        mimeType: photo.mimeType,
        size: photo.size,
        url: photo.publicUrl,
        previewUrl: photo.previewUrl,
      })),
    });
  } catch (error) {
    console.error('Journal image upload error:', { message: error.message, status: error.response?.status, yandexMessage: error.response?.data?.message });

    return res.status(500).json({ success: false, message: 'Failed to upload journal images' });
  }
};
