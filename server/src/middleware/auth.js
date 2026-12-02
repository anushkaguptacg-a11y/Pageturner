export function createAuthMiddleware(getSupabase) {
  async function extractUser(req) {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return null;
    }
    const token = authHeader.slice(7).trim();
    if (!token) return null;

    const supabase = getSupabase();
    if (!supabase) return null;

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return null;
    }
    return data.user;
  }

  async function optionalAuth(req, res, next) {
    try {
      req.user = await extractUser(req);
      next();
    } catch {
      req.user = null;
      next();
    }
  }

  async function requireAuth(req, res, next) {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        return res.status(503).json({
          error: 'Supabase is not configured. Check server/.env.',
          setupRequired: true
        });
      }

      const authHeader = req.headers.authorization || '';
      if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authentication required. Please log in.' });
      }

      const user = await extractUser(req);
      if (!user) {
        return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
      }

      req.user = user;
      next();
    } catch (err) {
      next(err);
    }
  }

  return { optionalAuth, requireAuth };
}
