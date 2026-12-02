import express from 'express';
import cors from 'cors';
import { getSupabaseAdmin, isSupabaseConfigured } from './config/supabase.js';
import { createAuthMiddleware } from './middleware/auth.js';
import { createBooksRouter } from './routes/books.js';
import { createOrdersRouter } from './routes/orders.js';
import { createFavoritesRouter } from './routes/favorites.js';
import { createCartRouter } from './routes/cart.js';

export function createApp({ supabaseClient } = {}) {
  const app = express();
  const getSupabase = () => supabaseClient || getSupabaseAdmin();

  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
  app.use(cors({ origin: [allowedOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'] }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    const configured = Boolean(supabaseClient) || isSupabaseConfigured();
    res.json({
      status: 'ok',
      supabaseConfigured: configured
    });
  });

  const auth = createAuthMiddleware(getSupabase);
  app.use('/api/books', createBooksRouter(getSupabase));
  app.use('/api/orders', createOrdersRouter(getSupabase, auth));
  app.use('/api/favorites', createFavoritesRouter(getSupabase, auth));
  app.use('/api/cart', createCartRouter(getSupabase, auth));

  // 404 for unknown API routes
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Centralized error handler
  app.use((err, req, res, _next) => {
    console.error('[Server Error]', err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal server error'
    });
  });

  return app;
}
