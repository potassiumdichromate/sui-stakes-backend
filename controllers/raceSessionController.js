import { randomBytes } from 'crypto';
import databaseService from '../services/databaseService.js';
import logger from '../utils/logger.js';

const CARS = [
  { id: 0, name: "Inferno" },
  { id: 1, name: "Azure" },
  { id: 2, name: "Viper" },
  { id: 3, name: "Voltage" },
  { id: 4, name: "Phantom" },
  { id: 5, name: "Enforcer" }
];

const HOUSE_EDGE = 0.94; // 6% house edge

export const playRace = async (req, res, next) => {
  try {
    const { userAddress, betAmount, selectedCar } = req.body;

    // Validation
    if (!userAddress || !betAmount || selectedCar === undefined) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields' 
      });
    }

    if (selectedCar < 0 || selectedCar > 5) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid car selection (0-5)' 
      });
    }

    const user = databaseService.getOrCreateUser(userAddress);

    console.log('🏎️ Race bet:', {
      userAddress,
      betAmount,
      selectedCar,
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

    // Generate race odds (weighted probabilities)
    const weights = Array.from({length: 6}, () => Math.random() * 0.5 + 0.5);
    
    // Sometimes give a car better odds
    if (Math.random() > 0.7) {
      const favoriteCar = Math.floor(Math.random() * 6);
      weights[favoriteCar] += 1.0;
    }

    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const probabilities = weights.map(w => w / totalWeight);

    // Calculate multipliers for each car
    const multipliers = probabilities.map(p => {
      const mult = (1 / p) * HOUSE_EDGE;
      return Math.max(1.1, parseFloat(mult.toFixed(2)));
    });

    // Determine winner using weighted random
    const serverSeed = randomBytes(32).toString('hex');
    const random = parseInt(serverSeed.slice(0, 8), 16) / 0xffffffff;
    
    let cumulative = 0;
    let winnerCar = 5; // Default to last car
    
    for (let i = 0; i < 6; i++) {
      cumulative += probabilities[i];
      if (random <= cumulative) {
        winnerCar = i;
        break;
      }
    }

    // Check if user won
    const won = selectedCar === winnerCar;
    const multiplier = won ? multipliers[selectedCar] : 0;
    const payout = won ? Math.floor(betAmount * multiplier) : 0;

    if (won) {
      user.balance += payout;
    }

    // Save bet record
    databaseService.addBet(
      userAddress,
      'race',
      betAmount,
      payout,
      multiplier,
      won,
      serverSeed.slice(0, 16)
    );

    logger.info('Race result', {
      userAddress,
      selectedCar: CARS[selectedCar].name,
      winnerCar: CARS[winnerCar].name,
      won,
      payout
    });

    res.json({
      success: true,
      won,
      selectedCar,
      winnerCar,
      winnerName: CARS[winnerCar].name,
      multiplier,
      multipliers, // Send all multipliers so frontend can display odds
      payout,
      newBalance: user.balance,
      serverSeed
    });

  } catch (error) {
    next(error);
  }
};