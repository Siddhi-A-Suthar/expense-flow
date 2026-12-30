import app from './app.js';
import { isSupabaseConfigured } from './supabase.js';

const PORT = Number(process.env.PORT) || 5050;

app.listen(PORT, () => {
  console.log(`ExpenseFlow Node.js API listening on http://localhost:${PORT}`);
  console.log(`Supabase configured: ${isSupabaseConfigured ? 'YES' : 'NO (using local JSON fallback)'}`);
});
