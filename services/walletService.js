import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';
import { decodeSuiPrivateKey } from '@mysten/sui.js/cryptography';
import { BLOCKCHAIN_CONFIG } from '../config/blockchain.js';

class WalletService {
  constructor() {
    this.initializeWallet();
  }

  initializeWallet() {
    const { secretKey } = decodeSuiPrivateKey(BLOCKCHAIN_CONFIG.HOT_WALLET_PRIVATE_KEY);
    this.keypair = Ed25519Keypair.fromSecretKey(secretKey);
    this.address = this.keypair.toSuiAddress();
    console.log('🔥 Hot Wallet Address:', this.address);
  }

  getKeypair() {
    return this.keypair;
  }

  getAddress() {
    return this.address;
  }
}

export default new WalletService();