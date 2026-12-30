import { Router } from 'express';
import { supabase, isSupabaseConfigured } from '../supabase.js';
import { localStore } from '../localStore.js';
import { hashPassword, verifyPassword, signToken, requireAuth } from '../auth.js';

const router = Router();

const sanitizeUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  avatarColor: u.avatar_color || 'from-blue-600 to-purple-600',
});

router.post('/signup', async (req, res) => {
  const { name, email, password, sampleTransactions } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (!cleanName || !cleanEmail.includes('@') || String(password || '').length < 6) {
    return res.status(400).json({ error: 'Provide a valid name, email, and password (6+ chars).' });
  }

  if (!isSupabaseConfigured || !supabase) {
    if (localStore.findUserByEmail(cleanEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const created = localStore.createUser(
      {
        name: cleanName,
        email: cleanEmail,
        password_hash: hashPassword(password),
        avatar_color: 'from-blue-600 to-purple-600',
      },
      Array.isArray(sampleTransactions) ? sampleTransactions : []
    );
    const user = sanitizeUser(created);
    return res.status(201).json({ user, token: signToken(user) });
  }

  const { data: existing } = await supabase
    .from('app_users')
    .select('id')
    .eq('email', cleanEmail)
    .maybeSingle();

  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const { data: created, error } = await supabase
    .from('app_users')
    .insert({
      name: cleanName,
      email: cleanEmail,
      password_hash: hashPassword(password),
      avatar_color: 'from-blue-600 to-purple-600',
    })
    .select('id, name, email, avatar_color')
    .single();

  if (error) return res.status(500).json({ error: error.message });

  if (Array.isArray(sampleTransactions) && sampleTransactions.length > 0) {
    const rows = sampleTransactions.map((t) => ({
      user_id: created.id,
      title: t.title,
      amount: Number(t.amount),
      type: t.type,
      category: t.category,
      date: t.date,
      description: t.description || '',
    }));
    await supabase.from('transactions').insert(rows);
  }

  const user = sanitizeUser(created);
  res.status(201).json({ user, token: signToken(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (!isSupabaseConfigured || !supabase) {
    const found = localStore.findUserByEmail(cleanEmail);
    if (!found || !verifyPassword(String(password || ''), found.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const user = sanitizeUser(found);
    return res.json({ user, token: signToken(user) });
  }

  const { data: found, error } = await supabase
    .from('app_users')
    .select('id, name, email, password_hash, avatar_color')
    .eq('email', cleanEmail)
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!found || !verifyPassword(String(password || ''), found.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const user = sanitizeUser(found);
  res.json({ user, token: signToken(user) });
});

router.get('/me', requireAuth, async (req, res) => {
  if (!isSupabaseConfigured || !supabase) {
    const found = localStore.findUserById(req.user.id);
    if (!found) return res.status(404).json({ error: 'User not found.' });
    return res.json({ user: sanitizeUser(found) });
  }

  const { data: found, error } = await supabase
    .from('app_users')
    .select('id, name, email, avatar_color')
    .eq('id', req.user.id)
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!found) return res.status(404).json({ error: 'User not found.' });
  res.json({ user: sanitizeUser(found) });
});

router.patch('/profile', requireAuth, async (req, res) => {
  const cleanName = String(req.body?.name || '').trim();
  if (!cleanName) return res.status(400).json({ error: 'Name is required.' });

  if (!isSupabaseConfigured || !supabase) {
    const updated = localStore.updateUserName(req.user.id, cleanName);
    if (!updated) return res.status(404).json({ error: 'User not found.' });
    return res.json({ user: sanitizeUser(updated) });
  }

  const { data: updated, error } = await supabase
    .from('app_users')
    .update({ name: cleanName })
    .eq('id', req.user.id)
    .select('id, name, email, avatar_color')
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ user: sanitizeUser(updated) });
});

export default router;
