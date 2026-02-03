import express from 'express';
import { getBalance } from '../controllers/balanceController.js';
import { verifyDeposit } from '../controllers/depositController.js';
import { withdraw } from '../controllers/withdrawController.js';
import { 
  placePlinko,
  placeCrash,
  placeMines,
  placeWheel,
  placeRace,
  placeScratch
} from '../controllers/betController.js';
import { 
  validateGetBalance,
  validateDeposit,
  validateWithdrawal,
  validatePlinko 
} from '../middleware/validator.js';

const router = express.Router();

// Balance & Transactions
router.get('/balance/:address', validateGetBalance, getBalance);
router.post('/deposit/verify', validateDeposit, verifyDeposit);
router.post('/withdraw', validateWithdrawal, withdraw);

// All Games
router.post('/bet/plinko', validatePlinko, placePlinko);
router.post('/bet/crash', placeCrash);
router.post('/bet/mines', placeMines);
router.post('/bet/wheel', placeWheel);
router.post('/bet/race', placeRace);
router.post('/bet/scratch', placeScratch);

export default router;