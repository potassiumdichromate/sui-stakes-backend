import blockchainService from '../services/blockchainService.js';
import databaseService from '../services/databaseService.js';
import logger from '../utils/logger.js';

// ==================== PLINKO ====================
export const placePlinko = async (req, res, next) => {
  const { userAddress, betAmount, risk, rows } = req.body;
  
  try {
    const user = databaseService.getOrCreateUser(userAddress);
    
    if (user.balance < betAmount) {
      return res.status(400).json({ success: false, error: 'Insufficient balance' });
    }

    databaseService.updateUserBalance(userAddress, user.balance - betAmount);

    const result = await blockchainService.executePlinko(betAmount, risk, rows);

    if (result.won) {
      databaseService.updateUserBalance(userAddress, user.balance - betAmount + result.payout);
    }

    databaseService.addBet(userAddress, 'plinko', betAmount, result.payout, result.multiplier, result.won, result.digest);

    const updatedUser = databaseService.getOrCreateUser(userAddress);

    res.json({
      success: true,
      won: result.won,
      multiplier: result.multiplier,
      payout: result.payout,
      finalPosition: result.final_position,
      newBalance: updatedUser.balance,
      txDigest: result.digest
    });

  } catch (error) {
    const user = databaseService.getOrCreateUser(userAddress);
    databaseService.updateUserBalance(userAddress, user.balance + betAmount);
    next(error);
  }
};

// ==================== CRASH ====================
export const placeCrash = async (req, res, next) => {
  const { userAddress, betAmount, targetStairs } = req.body;
  
  try {
    const user = databaseService.getOrCreateUser(userAddress);
    
    if (user.balance < betAmount) {
      return res.status(400).json({ success: false, error: 'Insufficient balance' });
    }

    databaseService.updateUserBalance(userAddress, user.balance - betAmount);

    const result = await blockchainService.executeCrash(betAmount, targetStairs);

    if (result.won) {
      databaseService.updateUserBalance(userAddress, user.balance - betAmount + result.payout);
    }

    databaseService.addBet(userAddress, 'crash', betAmount, result.payout, result.multiplier, result.won, result.digest);

    const updatedUser = databaseService.getOrCreateUser(userAddress);

    res.json({
      success: true,
      won: result.won,
      multiplier: result.multiplier,
      payout: result.payout,
      crashPoint: result.crashPoint,
      cashedOutAt: result.cashedOutAt,
      newBalance: updatedUser.balance,
      txDigest: result.digest
    });

  } catch (error) {
    const user = databaseService.getOrCreateUser(userAddress);
    databaseService.updateUserBalance(userAddress, user.balance + betAmount);
    next(error);
  }
};

// ==================== MINES ====================
export const placeMines = async (req, res, next) => {
  const { userAddress, betAmount, minesCount, tilesToReveal } = req.body;
  
  try {
    const user = databaseService.getOrCreateUser(userAddress);
    
    if (user.balance < betAmount) {
      return res.status(400).json({ success: false, error: 'Insufficient balance' });
    }

    databaseService.updateUserBalance(userAddress, user.balance - betAmount);

    const result = await blockchainService.executeMines(betAmount, minesCount, tilesToReveal);

    if (result.won) {
      databaseService.updateUserBalance(userAddress, user.balance - betAmount + result.payout);
    }

    databaseService.addBet(userAddress, 'mines', betAmount, result.payout, result.multiplier, result.won, result.digest);

    const updatedUser = databaseService.getOrCreateUser(userAddress);

    res.json({
      success: true,
      won: result.won,
      multiplier: result.multiplier,
      payout: result.payout,
      tilesRevealed: result.tilesRevealed,
      hitMineAt: result.hitMineAt,
      minesCount: result.minesCount,
      newBalance: updatedUser.balance,
      txDigest: result.digest
    });

  } catch (error) {
    const user = databaseService.getOrCreateUser(userAddress);
    databaseService.updateUserBalance(userAddress, user.balance + betAmount);
    next(error);
  }
};

// ==================== WHEEL ====================
export const placeWheel = async (req, res, next) => {
  const { userAddress, betAmount, targetNumber, risk } = req.body;
  
  try {
    const user = databaseService.getOrCreateUser(userAddress);
    
    if (user.balance < betAmount) {
      return res.status(400).json({ success: false, error: 'Insufficient balance' });
    }

    databaseService.updateUserBalance(userAddress, user.balance - betAmount);

    const result = await blockchainService.executeWheel(betAmount, targetNumber, risk);

    if (result.won) {
      databaseService.updateUserBalance(userAddress, user.balance - betAmount + result.payout);
    }

    databaseService.addBet(userAddress, 'wheel', betAmount, result.payout, result.multiplier, result.won, result.digest);

    const updatedUser = databaseService.getOrCreateUser(userAddress);

    res.json({
      success: true,
      won: result.won,
      multiplier: result.multiplier,
      payout: result.payout,
      targetNumber: result.targetNumber,
      resultNumber: result.resultNumber,
      newBalance: updatedUser.balance,
      txDigest: result.digest
    });

  } catch (error) {
    const user = databaseService.getOrCreateUser(userAddress);
    databaseService.updateUserBalance(userAddress, user.balance + betAmount);
    next(error);
  }
};

// ==================== RACE ====================
export const placeRace = async (req, res, next) => {
  const { userAddress, betAmount, selectedCar } = req.body;
  
  try {
    const user = databaseService.getOrCreateUser(userAddress);
    
    if (user.balance < betAmount) {
      return res.status(400).json({ success: false, error: 'Insufficient balance' });
    }

    databaseService.updateUserBalance(userAddress, user.balance - betAmount);

    const result = await blockchainService.executeRace(betAmount, selectedCar);

    if (result.won) {
      databaseService.updateUserBalance(userAddress, user.balance - betAmount + result.payout);
    }

    databaseService.addBet(userAddress, 'race', betAmount, result.payout, result.multiplier, result.won, result.digest);

    const updatedUser = databaseService.getOrCreateUser(userAddress);

    res.json({
      success: true,
      won: result.won,
      multiplier: result.multiplier,
      payout: result.payout,
      selectedCar: result.selectedCar,
      winnerCar: result.winnerCar,
      newBalance: updatedUser.balance,
      txDigest: result.digest
    });

  } catch (error) {
    const user = databaseService.getOrCreateUser(userAddress);
    databaseService.updateUserBalance(userAddress, user.balance + betAmount);
    next(error);
  }
};

// ==================== SCRATCH ====================
export const placeScratch = async (req, res, next) => {
  const { userAddress, betAmount, cardType } = req.body;
  
  try {
    const user = databaseService.getOrCreateUser(userAddress);
    
    if (user.balance < betAmount) {
      return res.status(400).json({ success: false, error: 'Insufficient balance' });
    }

    databaseService.updateUserBalance(userAddress, user.balance - betAmount);

    const result = await blockchainService.executeScratch(betAmount, cardType);

    if (result.won) {
      databaseService.updateUserBalance(userAddress, user.balance - betAmount + result.payout);
    }

    databaseService.addBet(userAddress, 'scratch', betAmount, result.payout, result.multiplier, result.won, result.digest);

    const updatedUser = databaseService.getOrCreateUser(userAddress);

    res.json({
      success: true,
      won: result.won,
      multiplier: result.multiplier,
      payout: result.payout,
      cardType: result.cardType,
      symbols: result.symbols,
      newBalance: updatedUser.balance,
      txDigest: result.digest
    });

  } catch (error) {
    const user = databaseService.getOrCreateUser(userAddress);
    databaseService.updateUserBalance(userAddress, user.balance + betAmount);
    next(error);
  }
};