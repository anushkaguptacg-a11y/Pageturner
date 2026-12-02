import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApp } from './app.js';
import { isSupabaseConfigured } from './config/supabase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = process.env.PORT || 5000;
const app = createApp();

app.listen(PORT, () => {
  console.log(`PageTurner API running on http://localhost:${PORT}`);
  if (!isSupabaseConfigured()) {
    console.warn(
      'Warning: Supabase credentials not detected in server/.env. ' +
      'Copy server/.env.example to server/.env and add your Supabase project keys.'
    );
  }
});
