import blockchainService from '../services/blockchainService.js';
import databaseService from '../services/databaseService.js';
import walletService from '../services/walletService.js';
import logger from '../utils/logger.js';

export const verifyDeposit = async (req, res, next) => {
  try {
    const { txDigest, userAddress } = req.body;
    
    const depositAmount = await blockchainService.verifyDeposit(
      txDigest, 
      walletService.getAddress()
    );

    if (depositAmount === 0) {
      return res.status(400).json({ 
        success: false,
        error: 'No deposit found' 
      });
    }

    const user = databaseService.getOrCreateUser(userAddress);
    const newBalance = user.balance + depositAmount;
    databaseService.updateUserBalance(userAddress, newBalance);
    databaseService.addTransaction(userAddress, 'deposit', depositAmount, txDigest);

    logger.info(`Deposit verified: ${userAddress} - ${depositAmount} MIST`);

    res.json({ 
      success: true,
      amount: depositAmount,
      newBalance
    });
  } catch (error) {
    next(error);
  }
};