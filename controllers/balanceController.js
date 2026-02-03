import databaseService from '../services/databaseService.js';
import logger from '../utils/logger.js';

export const getBalance = async (req, res, next) => {
  try {
    const { address } = req.params;
    const user = databaseService.getOrCreateUser(address);

    res.json({
      success: true,
      balance: user.balance,
      address: user.address
    });

  } catch (error) {
    logger.error('Balance fetch error:', error);
    next(error);
  }
};