import express from 'express';
import { playRace } from '../controllers/raceSessionController.js';

const router = express.Router();

router.post('/play', playRace);

export default router;