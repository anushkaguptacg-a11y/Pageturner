import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { getSupabaseAdmin } from './config/supabase.js';
import { BOOKS_SEED } from './data/booksSeed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function seedBooks() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    console.error('Error: Supabase is not configured in server/.env.');
    process.exit(1);
  }

  console.log(`Seeding ${BOOKS_SEED.length} PageTurner books into Supabase...`);
  const { data, error } = await supabase
    .from('books')
    .upsert(BOOKS_SEED, { onConflict: 'id' })
    .select('id, title');

  if (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }

  console.log(`Successfully seeded ${data.length} books!`);
  process.exit(0);
}

seedBooks();
