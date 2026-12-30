import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { isSupabaseConfigured } from './supabase.js';
import authRoutes from './routes/auth.js';
import transactionRoutes from './routes/transactions.js';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || true,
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

export default app;
