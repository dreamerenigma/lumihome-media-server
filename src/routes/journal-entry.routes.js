import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { uploadJournalImages } from '../middleware/upload.middleware.js';
import { uploadJournalEntryPhotos } from '../controllers/journal-entry.controller.js';

const router = Router();

router.post(
  '/:journalId/entries/:entryId/photos',
  authMiddleware,
  uploadJournalImages,
  uploadJournalEntryPhotos,
);

export default router;
