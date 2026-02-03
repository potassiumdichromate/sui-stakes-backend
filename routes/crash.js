import express from 'express';
import { startCrashSession, finalizeCrashSession, checkCrashStatus } from '../controllers/crashSessionController.js';

const router = express.Router();

router.post('/start', startCrashSession);
router.post('/finalize', finalizeCrashSession);
router.post('/check', checkCrashStatus);

export default router;