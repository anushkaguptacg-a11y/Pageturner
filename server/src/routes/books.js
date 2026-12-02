import { Router } from 'express';

const CONDITION_MAP = {
  'Like New': 'Like New',
  'Good': 'Good Condition',
  'Good Condition': 'Good Condition',
  'Acceptable': 'Acceptable'
};

export function createBooksRouter(getSupabase) {
  const router = Router();

  // GET /api/books - list, search, filter, sort books from Supabase
  router.get('/', async (req, res, next) => {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        return res.status(503).json({
          error: 'Supabase is not configured yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to server/.env.',
          setupRequired: true
        });
      }

      const {
        type,
        search,
        category,
        condition,
        maxPrice,
        minRating,
        bestseller,
        sort = 'bestseller'
      } = req.query;

      // Explicit empty category selection returns 0 results cleanly
      if (category === 'none') {
        return res.json({ books: [], total: 0 });
      }

      let query = supabase.from('books').select('*');

      if (type === 'indie' || type === 'thrifted') {
        query = query.eq('book_type', type);
      }

      if (bestseller === 'true') {
        query = query.eq('is_bestseller', true);
      }

      if (category) {
        const categories = String(category)
          .split(',')
          .map(c => c.trim())
          .filter(Boolean);
        if (categories.length > 0) {
          query = query.in('category', categories);
        }
      }

      if (condition && condition !== 'All Thrifted' && type !== 'indie') {
        const mapped = CONDITION_MAP[String(condition)];
        if (mapped) {
          query = query.eq('condition', mapped);
        }
      }

      if (maxPrice !== undefined && maxPrice !== '') {
        const parsedMax = Number(maxPrice);
        if (!Number.isNaN(parsedMax) && parsedMax >= 0) {
          query = query.lte('price', parsedMax);
        }
      }

      if (minRating !== undefined && minRating !== '') {
        const parsedRating = Number(minRating);
        if (!Number.isNaN(parsedRating) && parsedRating > 0) {
          query = query.gte('rating', parsedRating);
        }
      }

      if (search && String(search).trim()) {
        const term = String(search).trim().replace(/[%_]/g, '');
        query = query.or(`title.ilike.%${term}%,author.ilike.%${term}%`);
      }

      if (sort === 'price-low') {
        query = query.order('price', { ascending: true });
      } else if (sort === 'price-high') {
        query = query.order('price', { ascending: false });
      } else if (sort === 'rating') {
        query = query.order('rating', { ascending: false });
      } else {
        query = query
          .order('is_bestseller', { ascending: false })
          .order('rating', { ascending: false });
      }

      const { data, error } = await query;
      if (error) {
        return res.status(500).json({ error: error.message });
      }

      return res.json({ books: data || [], total: (data || []).length });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/books/:id - get single book + its New/Thrifted sibling variants
  router.get('/:id', async (req, res, next) => {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        return res.status(503).json({
          error: 'Supabase is not configured yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to server/.env.',
          setupRequired: true
        });
      }

      const { id } = req.params;
      const { data: book, error } = await supabase
        .from('books')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) {
        return res.status(500).json({ error: error.message });
      }
      if (!book) {
        return res.status(404).json({ error: 'Book not found' });
      }

      const { data: siblings, error: siblingErr } = await supabase
        .from('books')
        .select('*')
        .eq('title', book.title);

      if (siblingErr) {
        return res.status(500).json({ error: siblingErr.message });
      }

      const list = siblings || [book];
      const indieVariant = list.find(b => b.book_type === 'indie') || null;
      const thriftedVariant = list.find(b => b.book_type === 'thrifted') || null;

      return res.json({
        book,
        variants: {
          indie: indieVariant,
          thrifted: thriftedVariant
        }
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
