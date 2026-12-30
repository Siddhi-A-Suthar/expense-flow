import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { isSupabaseConfigured } from './supabase.js';
import authRoutes from './routes/auth.js';
import transactionRoutes from './routes/transactions.js';

const app = express();
const PORT = Number(process.env.PORT) || 5050;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'expenseflow-api',
    supabaseConnected: isSupabaseConfigured,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);

app.listen(PORT, () => {
  console.log(`ExpenseFlow Node.js API listening on http://localhost:${PORT}`);
  console.log(`Supabase configured: ${isSupabaseConfigured ? 'YES' : 'NO (add credentials to .env)'}`);
});
