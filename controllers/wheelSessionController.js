import { randomBytes } from 'crypto';
import databaseService from '../services/databaseService.js';
import logger from '../utils/logger.js';

// Risk multipliers (matching frontend)
const RISK_CONFIG = {
  low: { multiplier: 1.5, name: 'Standard' },
  med: { multiplier: 3.0, name: 'Balanced' },
  high: { multiplier: 10.0, name: 'High Risk' }
};

export const playWheel = async (req, res, next) => {
  try {
    const { userAddress, betAmount, targetNumber, risk } = req.body;

    // Validation
    if (!userAddress || !betAmount || targetNumber === undefined || !risk) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields' 
      });
    }

    if (targetNumber < 1 || targetNumber > 10) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid target number (1-10)' 
      });
    }

    if (!RISK_CONFIG[risk]) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid risk level' 
      });
    }

    const user = databaseService.getOrCreateUser(userAddress);

    console.log('🎡 Wheel bet:', {
      userAddress,
      betAmount,
      targetNumber,
      risk,
      userBalance: user.balance
    });

    if (user.balance < betAmount) {
      return res.status(400).json({ 
        success: false, 
        error: 'Insufficient balance' 
      });
    }

    // Deduct bet
    user.balance -= betAmount;

    // Generate result (1-10)
    const serverSeed = randomBytes(32).toString('hex');
    const random = parseInt(serverSeed.slice(0, 8), 16) / 0xffffffff;
    const resultNumber = Math.floor(random * 10) + 1; // 1-10

    // Check win
    const won = resultNumber === targetNumber;
    const multiplier = won ? RISK_CONFIG[risk].multiplier : 0;
    const payout = won ? Math.floor(betAmount * multiplier) : 0;

    if (won) {
      user.balance += payout;
    }

    // Save bet record
    databaseService.addBet(
      userAddress,
      'wheel',
      betAmount,
      payout,
      multiplier,
      won,
      serverSeed.slice(0, 16) // Use first 16 chars as txDigest
    );

    logger.info('Wheel result', {
      userAddress,
      targetNumber,
      resultNumber,
      won,
      payout
    });

    res.json({
      success: true,
      won,
      targetNumber,
      resultNumber,
      multiplier,
      payout,
      newBalance: user.balance,
      serverSeed
    });

  } catch (error) {
    next(error);
  }
};