import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.VERCEL
  ? '/tmp/expenseflow-local-db.json'
  : path.join(__dirname, 'local-db.json');

function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) return { users: [], transactions: [], nextTxId: 1 };
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      nextTxId: Number(parsed.nextTxId) || 1,
    };
  } catch {
    return { users: [], transactions: [], nextTxId: 1 };
  }
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

export const localStore = {
  findUserByEmail(email) {
    const db = readDb();
    return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  findUserById(id) {
    const db = readDb();
    return db.users.find((u) => u.id === id) || null;
  },

  createUser({ name, email, password_hash, avatar_color }, sampleTransactions = []) {
    const db = readDb();
    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      password_hash,
      avatar_color: avatar_color || 'from-blue-600 to-purple-600',
      created_at: new Date().toISOString(),
    };
    db.users.push(user);

    for (const t of sampleTransactions) {
      db.transactions.push({
        id: db.nextTxId++,
        user_id: user.id,
        title: t.title,
        amount: Number(t.amount),
        type: t.type,
        category: t.category,
        date: t.date,
        description: t.description || '',
        created_at: new Date().toISOString(),
      });
    }

    writeDb(db);
    return user;
  },

  updateUserName(id, name) {
    const db = readDb();
    const user = db.users.find((u) => u.id === id);
    if (!user) return null;
    user.name = name;
    writeDb(db);
    return user;
  },

  listTransactions(userId) {
    const db = readDb();
    return db.transactions
      .filter((t) => t.user_id === userId)
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  },

  createTransaction(userId, payload) {
    const db = readDb();
    const row = {
      id: db.nextTxId++,
      user_id: userId,
      title: String(payload.title).trim(),
      amount: Number(payload.amount),
      type: payload.type,
      category: payload.category,
      date: payload.date,
      description: String(payload.description || ''),
      created_at: new Date().toISOString(),
    };
    db.transactions.push(row);
    writeDb(db);
    return row;
  },

  updateTransaction(userId, id, payload) {
    const db = readDb();
    const row = db.transactions.find((t) => t.id === id && t.user_id === userId);
    if (!row) return null;
    row.title = String(payload.title || '').trim();
    row.amount = Number(payload.amount);
    row.type = payload.type;
    row.category = payload.category;
    row.date = payload.date;
    row.description = String(payload.description || '');
    writeDb(db);
    return row;
  },

  deleteTransaction(userId, id) {
    const db = readDb();
    db.transactions = db.transactions.filter((t) => !(t.id === id && t.user_id === userId));
    writeDb(db);
  },

  clearTransactions(userId) {
    const db = readDb();
    db.transactions = db.transactions.filter((t) => t.user_id !== userId);
    writeDb(db);
  },
};
