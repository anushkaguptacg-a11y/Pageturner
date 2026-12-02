import { Router } from 'express';

export function createFavoritesRouter(getSupabase, { requireAuth }) {
  const router = Router();

  // GET /api/favorites - fetch logged-in user's favorite books
  router.get('/', requireAuth, async (req, res, next) => {
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('favorites')
        .select('book_id, created_at, books(*)')
        .eq('user_id', req.user.id)
        .order('created_at', { ascending: false });

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      const items = data || [];
      return res.json({
        favoriteIds: items.map(item => item.book_id),
        books: items.map(item => item.books).filter(Boolean)
      });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/favorites - add a book to favorites
  router.post('/', requireAuth, async (req, res, next) => {
    try {
      const supabase = getSupabase();
      const bookId = String(req.body?.bookId || '').trim();
      if (!bookId) {
        return res.status(400).json({ error: 'bookId is required.' });
      }

      const { error } = await supabase
        .from('favorites')
        .upsert(
          { user_id: req.user.id, book_id: bookId },
          { onConflict: 'user_id,book_id' }
        );

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      return res.status(201).json({ bookId, saved: true });
    } catch (err) {
      next(err);
    }
  });

  // DELETE /api/favorites/:bookId - remove a book from favorites
  router.delete('/:bookId', requireAuth, async (req, res, next) => {
    try {
      const supabase = getSupabase();
      const { bookId } = req.params;
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', req.user.id)
        .eq('book_id', bookId);

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      return res.json({ bookId, saved: false });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
