import { body, param, validationResult } from 'express-validator';

// Middleware to check validation results
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      error: 'Validation failed',
      details: errors.array() 
    });
  }
  next();
};

// Validate Sui address format
const isSuiAddress = (value) => {
  return /^0x[a-fA-F0-9]{64}$/.test(value);
};

// Balance validation
export const validateGetBalance = [
  param('address')
    .custom(isSuiAddress)
    .withMessage('Invalid Sui address format'),
  validate
];

// Deposit validation
export const validateDeposit = [
  body('txDigest')
    .isString()
    .notEmpty()
    .withMessage('Transaction digest is required'),
  body('userAddress')
    .custom(isSuiAddress)
    .withMessage('Invalid user address'),
  validate
];

// Withdrawal validation
export const validateWithdrawal = [
  body('userAddress')
    .custom(isSuiAddress)
    .withMessage('Invalid user address'),
  body('amount')
    .isInt({ min: 1000000 }) // Minimum 0.001 SUI
    .withMessage('Amount must be at least 0.001 SUI (1000000 MIST)'),
  validate
];

// Bet validation
export const validatePlinko = [
  body('userAddress')
    .custom(isSuiAddress)
    .withMessage('Invalid user address'),
  body('betAmount')
    .isInt({ min: 1000000 }) // Minimum 0.001 SUI
    .withMessage('Bet amount must be at least 0.001 SUI'),
  body('risk')
    .isIn(['low', 'medium', 'high'])
    .withMessage('Risk must be low, medium, or high'),
  body('rows')
    .isIn([8, 12, 16])
    .withMessage('Rows must be 8, 12, or 16'),
  validate
];