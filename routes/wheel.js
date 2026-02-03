import express from 'express';
import { playWheel } from '../controllers/wheelSessionController.js';

const router = express.Router();

router.post('/play', playWheel);

export default router;