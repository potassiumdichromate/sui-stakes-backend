import fs from 'fs';

const DB_FILE = 'database.json';

class DatabaseService {
  constructor() {
    this.db = this.loadDB();
  }

  loadDB() {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    }
    return { users: {}, transactions: [], bets: [] };
  }

  saveDB() {
    fs.writeFileSync(DB_FILE, JSON.stringify(this.db, null, 2));
  }

  getOrCreateUser(address) {
    if (!this.db.users[address]) {
      this.db.users[address] = {
        address,
        balance: 0,
        createdAt: new Date().toISOString(),
      };
      this.saveDB();
    }
    return this.db.users[address];
  }

  updateUserBalance(address, newBalance) {
    const user = this.getOrCreateUser(address);
    user.balance = newBalance;
    this.saveDB();
    return user;
  }

  addTransaction(userAddress, type, amount, txDigest) {
    this.db.transactions.push({
      id: this.db.transactions.length + 1,
      userAddress,
      type,
      amount,
      txDigest,
      createdAt: new Date().toISOString(),
    });
    this.saveDB();
  }

  addBet(userAddress, game, betAmount, payout, multiplier, won, txDigest) {
    this.db.bets.push({
      id: this.db.bets.length + 1,
      userAddress,
      game,
      betAmount,
      payout,
      multiplier,
      won,
      txDigest,
      createdAt: new Date().toISOString(),
    });
    this.saveDB();
  }

  getUserBets(userAddress, limit = 10) {
    return this.db.bets
      .filter(bet => bet.userAddress === userAddress)
      .slice(-limit)
      .reverse();
  }
}

export default new DatabaseService();