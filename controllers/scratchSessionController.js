import { randomBytes } from 'crypto';
import databaseService from '../services/databaseService.js';
import logger from '../utils/logger.js';

const CARD_TYPES = {
  standard: { 
    name: 'Standard', 
    cost: 0.01, // 10 MIST = 0.00000001 SUI, let's use 0.01 SUI
    payout: [0, 0, 2, 5, 10, 50],
    rtp: 0.30
  },
  silver: { 
    name: 'Silver 7s', 
    cost: 0.05,
    payout: [0, 0, 5, 10, 25, 100],
    rtp: 0.35
  },
  gold: { 
    name: 'Gold Rush', 
    cost: 0.1,
    payout: [0, 0, 10, 50, 100, 500],
    rtp: 0.40
  },
  platinum: { 
    name: 'Platinum', 
    cost: 0.5,
    payout: [0, 0, 5, 100, 1000, 5000],
    rtp: 0.45
  }
};

const SYMBOLS = [
  'cherry', 'lemon', 'grape', 'gem', 'bell', 'crown', 'clover', 'star'
];

function checkLineWin(grid) {
  const lines = [
    [0,1,2], [3,4,5], [6,7,8], // Rows
    [0,3,6], [1,4,7], [2,5,8], // Cols
    [0,4,8], [2,4,6]           // Diagonals
  ];
  
  for (let line of lines) {
    const [a, b, c] = line;
    if (grid[a] && grid[a] === grid[b] && grid[a] === grid[c]) {
      return true;
    }
  }
  return false;
}

function generateOutcome(cardConfig) {
  const serverSeed = randomBytes(32).toString('hex');
  const random = parseInt(serverSeed.slice(0, 8), 16) / 0xffffffff;
  
  const isWin = random < cardConfig.rtp;
  
  let grid = new Array(9).fill(null);
  let winSymbol = null;
  let multiplier = 0;
  
  if (isWin) {
    const payouts = cardConfig.payout;
    const rand = Math.random();
    
    // Determine multiplier based on rarity
    if (rand > 0.95) multiplier = payouts[5];      // 5% - Jackpot
    else if (rand > 0.80) multiplier = payouts[4]; // 15% - Big win
    else multiplier = payouts[2];                   // 80% - Small win
    
    // Pick winning symbol
    winSymbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    
    // Pick a random winning line
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const winLine = lines[Math.floor(Math.random() * lines.length)];
    
    // Fill winning line with same symbol
    winLine.forEach(i => grid[i] = winSymbol);
    
    // Fill rest with random symbols (not the winning symbol)
    for(let i = 0; i < 9; i++) {
      if(grid[i] === null) {
        let s;
        do {
          s = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
        } while(s === winSymbol);
        grid[i] = s;
      }
    }
  } else {
    // Generate losing grid (no winning lines)
    let safe = false;
    while(!safe) {
      for(let i = 0; i < 9; i++) {
        grid[i] = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      }
      if (!checkLineWin(grid)) safe = true;
    }
  }
  
  return {
    win: isWin,
    multiplier,
    grid,
    winSymbol,
    serverSeed
  };
}

export const playScratch = async (req, res, next) => {
  try {
    const { userAddress, cardType } = req.body;

    if (!userAddress || !cardType) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields' 
      });
    }

    const cardConfig = CARD_TYPES[cardType];
    if (!cardConfig) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid card type' 
      });
    }

    const user = databaseService.getOrCreateUser(userAddress);
    const betAmount = Math.floor(cardConfig.cost * 1_000_000_000); // Convert to MIST

    console.log('🎰 Scratch bet:', {
      userAddress,
      cardType,
      betAmount,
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

    // Generate outcome
    const outcome = generateOutcome(cardConfig);
    
    const payout = outcome.win ? Math.floor(betAmount * outcome.multiplier) : 0;

    if (outcome.win) {
      user.balance += payout;
    }

    // Save bet record
    databaseService.addBet(
      userAddress,
      'scratch',
      betAmount,
      payout,
      outcome.multiplier,
      outcome.win,
      outcome.serverSeed.slice(0, 16)
    );

    logger.info('Scratch result', {
      userAddress,
      cardType,
      won: outcome.win,
      payout
    });

    res.json({
      success: true,
      won: outcome.win,
      multiplier: outcome.multiplier,
      grid: outcome.grid,
      winSymbol: outcome.winSymbol,
      payout,
      newBalance: user.balance,
      serverSeed: outcome.serverSeed
    });

  } catch (error) {
    next(error);
  }
};

export const playBatchScratch = async (req, res, next) => {
  try {
    const { userAddress, cardType, count } = req.body;

    if (!userAddress || !cardType || !count) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields' 
      });
    }

    if (count < 1 || count > 100) {
      return res.status(400).json({ 
        success: false, 
        error: 'Count must be between 1 and 100' 
      });
    }

    const cardConfig = CARD_TYPES[cardType];
    if (!cardConfig) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid card type' 
      });
    }

    const user = databaseService.getOrCreateUser(userAddress);
    const costPerCard = Math.floor(cardConfig.cost * 1_000_000_000);
    const totalCost = costPerCard * count;

    if (user.balance < totalCost) {
      return res.status(400).json({ 
        success: false, 
        error: 'Insufficient balance' 
      });
    }

    // Deduct total cost
    user.balance -= totalCost;

    // Determine batch luck profile
    const luck = Math.random();
    let winRate;
    
    if (luck > 0.90) { // 10% Super Luck
      winRate = 0.7 + (Math.random() * 0.2);
    } else if (luck > 0.60) { // 30% Good Luck
      winRate = 0.4 + (Math.random() * 0.2);
    } else { // 60% Normal Luck
      winRate = 0.2 + (Math.random() * 0.2);
    }

    const targetWins = Math.round(count * winRate);
    let results = Array(count).fill(false);
    for(let i = 0; i < targetWins && i < count; i++) {
      results[i] = true;
    }

    // Shuffle
    for (let i = results.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [results[i], results[j]] = [results[j], results[i]];
    }

    // Generate outcomes
    const outcomes = [];
    let totalPayout = 0;

    for(let i = 0; i < count; i++) {
      const outcome = generateOutcome(cardConfig);
      
      // Override win status based on batch luck
      if (!results[i]) {
        outcome.win = false;
        outcome.multiplier = 0;
      }
      
      const payout = outcome.win ? Math.floor(costPerCard * outcome.multiplier) : 0;
      
      // Apply max win cap for large batches
      let maxWinCap = 100;
      if (count === 100) maxWinCap = 40;
      else if (count === 50) maxWinCap = 60;
      
      const cappedPayout = outcome.win && payout > maxWinCap ? maxWinCap : payout;
      
      outcomes.push({
        win: outcome.win,
        multiplier: outcome.multiplier,
        grid: outcome.grid,
        winSymbol: outcome.winSymbol,
        payout: cappedPayout
      });
      
      totalPayout += cappedPayout;
    }

    // Add total payout to balance
    user.balance += totalPayout;

    // Save bet record
    databaseService.addBet(
      userAddress,
      'scratch_batch',
      totalCost,
      totalPayout,
      totalPayout / totalCost,
      totalPayout > 0,
      `batch_${count}`
    );

    logger.info('Batch scratch result', {
      userAddress,
      cardType,
      count,
      totalPayout
    });

    res.json({
      success: true,
      outcomes,
      totalPayout,
      newBalance: user.balance
    });

  } catch (error) {
    next(error);
  }
};