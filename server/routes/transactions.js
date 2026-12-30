import { Router } from 'express';
import { supabase, isSupabaseConfigured } from '../supabase.js';
import { localStore } from '../localStore.js';
import { requireAuth } from '../auth.js';

const router = Router();

router.use(requireAuth);

const mapRow = (row) => ({
  id: row.id,
  title: row.title,
  amount: Number(row.amount),
  type: row.type,
  category: row.category,
  date: row.date,
  description: row.description || '',
  createdAt: row.created_at,
});

router.get('/', async (req, res) => {
  if (!isSupabaseConfigured || !supabase) {
    return res.json({ transactions: localStore.listTransactions(req.user.id).map(mapRow) });
  }

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', req.user.id)
    .order('date', { ascending: false })
    .order('id', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ transactions: (data || []).map(mapRow) });
});

router.post('/', async (req, res) => {
  const { title, amount, type, category, date, description } = req.body || {};
  if (!title || !(Number(amount) > 0) || !['income', 'expense'].includes(type) || !category || !date) {
    return res.status(400).json({ error: 'Invalid transaction payload.' });
  }

  if (!isSupabaseConfigured || !supabase) {
    const row = localStore.createTransaction(req.user.id, { title, amount, type, category, date, description });
    return res.status(201).json({ transaction: mapRow(row) });
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: req.user.id,
      title: String(title).trim(),
      amount: Number(amount),
      type,
      category,
      date,
      description: String(description || ''),
    })
    .select('*')
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ transaction: mapRow(data) });
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { title, amount, type, category, date, description } = req.body || {};

  if (!isSupabaseConfigured || !supabase) {
    const row = localStore.updateTransaction(req.user.id, id, { title, amount, type, category, date, description });
    if (!row) return res.status(404).json({ error: 'Transaction not found.' });
    return res.json({ transaction: mapRow(row) });
  }

  const { data, error } = await supabase
    .from('transactions')
    .update({
      title: String(title || '').trim(),
      amount: Number(amount),
      type,
      category,
      date,
      description: String(description || ''),
    })
    .eq('id', id)
    .eq('user_id', req.user.id)
    .select('*')
    .single();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Transaction not found.' });
  res.json({ transaction: mapRow(data) });
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!isSupabaseConfigured || !supabase) {
    localStore.deleteTransaction(req.user.id, id);
    return res.json({ ok: true });
  }

  const { error } = await supabase.from('transactions').delete().eq('id', id).eq('user_id', req.user.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

router.delete('/', async (req, res) => {
  if (!isSupabaseConfigured || !supabase) {
    localStore.clearTransactions(req.user.id);
    return res.json({ ok: true });
  }

  const { error } = await supabase.from('transactions').delete().eq('user_id', req.user.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

export default router;
