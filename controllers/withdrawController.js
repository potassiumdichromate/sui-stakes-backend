import { TransactionBlock } from '@mysten/sui.js/transactions';
import walletService from '../services/walletService.js';
import databaseService from '../services/databaseService.js';
import blockchainService from '../services/blockchainService.js';
import logger from '../utils/logger.js';

export const withdraw = async (req, res, next) => {
  try {
    const { userAddress, amount } = req.body;
    
    const user = databaseService.getOrCreateUser(userAddress);
    
    if (user.balance < amount) {
      return res.status(400).json({ 
        success: false,
        error: 'Insufficient balance' 
      });
    }

    // Deduct balance first
    databaseService.updateUserBalance(userAddress, user.balance - amount);

    try {
      // Send SUI from hot wallet
      const txb = new TransactionBlock();
      const [coin] = txb.splitCoins(txb.gas, [amount]);
      txb.transferObjects([coin], userAddress);

      const result = await blockchainService.client.signAndExecuteTransactionBlock({
        signer: walletService.getKeypair(),
        transactionBlock: txb,
        options: { showEffects: true },
      });

      databaseService.addTransaction(userAddress, 'withdrawal', amount, result.digest);

      logger.info(`Withdrawal: ${userAddress} - ${amount} MIST - ${result.digest}`);

      res.json({ 
        success: true,
        txDigest: result.digest,
        newBalance: user.balance - amount
      });

    } catch (txError) {
      // Refund on failure
      databaseService.updateUserBalance(userAddress, user.balance);
      throw txError;
    }

  } catch (error) {
    logger.error('Withdrawal error:', error);
    next(error);
  }
};