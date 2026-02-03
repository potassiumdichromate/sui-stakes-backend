import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import walletService from './services/walletService.js';
import logger from './utils/logger.js';
import crashRoutes from './routes/crash.js';
import wheelRoutes from './routes/wheel.js';
import raceRoutes from './routes/race.js';
import scratchRoutes from './routes/scratch.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', routes);
app.use('/api/race', raceRoutes);

app.use('/api/crash', crashRoutes);
app.use('/api/scratch', scratchRoutes);

// Error handling
app.use(errorHandler);

app.use('/api/wheel', wheelRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
});