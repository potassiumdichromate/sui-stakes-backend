import dotenv from 'dotenv';
dotenv.config();

export const BLOCKCHAIN_CONFIG = {
  NETWORK: process.env.SUI_NETWORK || 'mainnet',
  PACKAGE_ID: process.env.PACKAGE_ID,
  HOUSE_POOL_ID: process.env.HOUSE_POOL_ID,
  HOT_WALLET_PRIVATE_KEY: process.env.HOT_WALLET_PRIVATE_KEY,
};