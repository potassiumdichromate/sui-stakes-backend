import { randomBytes } from 'crypto';
import databaseService from '../services/databaseService.js';
import logger from '../utils/logger.js';

// Store active sessions in memory (use Redis in production)
const activeSessions = new Map();

export const startCrashSession = async (req, res, next) => {
  try {
    const { userAddress, betAmount } = req.body;

    if (!userAddress || !betAmount) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const user = databaseService.getOrCreateUser(userAddress);

    if (user.balance < betAmount) {
      return res.status(400).json({ success: false, error: 'Insufficient balance' });
    }

    // Deduct bet
    user.balance -= betAmount;

    // Generate server seed and crash point
    const serverSeed = randomBytes(32).toString('hex');
    const clientSeed = randomBytes(32).toString('hex');
    
    // Generate crash point (1-20, weighted towards lower)
    const random = parseInt(serverSeed.slice(0, 8), 16) / 0xffffffff;
    const crashStair = Math.floor(1 + Math.pow(random, 2) * 20); // 1-20

    // Create session
    const sessionId = randomBytes(16).toString('hex');
    activeSessions.set(sessionId, {
      userAddress,
      betAmount,
      serverSeed,
      clientSeed,
      crashStair,
      startTime: Date.now()
    });

    logger.info('Crash session started', { sessionId, crashStair, betAmount });

    res.json({
      success: true,
      sessionId,
      clientSeed,
      newBalance: user.balance
    });

  } catch (error) {
    next(error);
  }
};

export const finalizeCrashSession = async (req, res, next) => {
  try {
    const { sessionId, cashedOutAt } = req.body;

    if (!sessionId) {
      return res.status(400).json({ success: false, error: 'Missing session ID' });
    }

    const session = activeSessions.get(sessionId);

    if (!session) {
      return res.status(400).json({ success: false, error: 'Invalid session' });
    }

    const user = databaseService.getOrCreateUser(session.userAddress);
    const { betAmount, crashStair } = session;

    let won = false;
    let finalStair = crashStair;
    let multiplier = 1.0;
    let payout = 0;

    if (cashedOutAt && cashedOutAt < crashStair) {
      // Player cashed out before crash - WIN!
      won = true;
      finalStair = cashedOutAt;
      multiplier = Math.pow(1.15, cashedOutAt);
      payout = betAmount * multiplier;
      user.balance += payout;
    } else {
      // Crashed or invalid cashout - LOSS
      won = false;
      multiplier = 0;
      payout = 0;
    }

    // Remove session
    activeSessions.delete(sessionId);

    logger.info('Crash session finalized', {
      sessionId,
      won,
      crashStair,
      cashedOutAt,
      payout
    });

    res.json({
      success: true,
      won,
      crashStair,
      cashedOutAt: finalStair,
      multiplier,
      payout,
      newBalance: user.balance,
      serverSeed: session.serverSeed
    });

  } catch (error) {
    next(error);
  }
};

export const checkCrashStatus = async (req, res, next) => {
  try {
    const { sessionId, currentStair } = req.body;

    const session = activeSessions.get(sessionId);

    if (!session) {
      return res.status(400).json({ success: false, error: 'Invalid session' });
    }

    const crashed = currentStair >= session.crashStair;

    if (crashed) {
      // Auto-finalize as loss
      activeSessions.delete(sessionId);
      
      logger.info('Crash detected', {
        sessionId,
        crashStair: session.crashStair,
        currentStair
      });

      res.json({
        success: true,
        crashed: true,
        crashStair: session.crashStair
      });
    } else {
      res.json({
        success: true,
        crashed: false
      });
    }

  } catch (error) {
    next(error);
  }
};