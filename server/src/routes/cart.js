import { Router } from 'express';

export function createCartRouter(getSupabase, { requireAuth }) {
  const router = Router();

  // GET /api/cart - fetch logged-in user's persisted cart items
  router.get('/', requireAuth, async (req, res, next) => {
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('cart_items')
        .select('book_id, quantity, books(*)')
        .eq('user_id', req.user.id)
        .order('created_at', { ascending: true });

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      const items = (data || [])
        .filter(row => row.books)
        .map(row => ({
          id: row.books.id,
          bookId: row.books.id,
          title: row.books.title,
          author: row.books.author,
          price: Number(row.books.price),
          cover: row.books.cover_image,
          type: row.books.book_type === 'indie' ? 'New Copy' : 'Thrifted Copy',
          condition: row.books.book_type === 'indie'
            ? 'Indie / New'
            : `Thrifted / ${row.books.condition}`,
          quantity: row.quantity
        }));

      return res.json({ items });
    } catch (err) {
      next(err);
    }
  });

  // PUT /api/cart - sync full cart for logged-in user
  router.put('/', requireAuth, async (req, res, next) => {
    try {
      const supabase = getSupabase();
      const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

      const validItems = [];
      for (const item of rawItems) {
        const bookId = String(item?.bookId || item?.id || '').trim();
        const quantity = Number(item?.quantity);
        if (!bookId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
          return res.status(400).json({ error: 'Invalid cart item or quantity.' });
        }
        validItems.push({ user_id: req.user.id, book_id: bookId, quantity });
      }

      // Clear existing cart rows and insert current list
      const { error: delErr } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', req.user.id);

      if (delErr) {
        return res.status(500).json({ error: delErr.message });
      }

      if (validItems.length > 0) {
        const { error: insErr } = await supabase
          .from('cart_items')
          .insert(validItems);

        if (insErr) {
          return res.status(500).json({ error: insErr.message });
        }
      }

      return res.json({ synced: true, count: validItems.length });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
