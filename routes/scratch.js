import express from 'express';
import { playScratch, playBatchScratch } from '../controllers/scratchSessionController.js';

const router = express.Router();

router.post('/play', playScratch);
router.post('/batch', playBatchScratch);

export default router;