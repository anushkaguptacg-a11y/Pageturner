-- ============================================================================
-- PageTurner - Safe Table Permission Fix (Non-Destructive)
-- Run this in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Does NOT modify data, drop tables, or weaken any RLS policies.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Allow backend (service_role) to read & write tables via Express API
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.books,
  public.profiles,
  public.orders,
  public.order_items,
  public.favorites,
  public.cart_items
TO service_role;

-- Allow public/logged-in read access to books (enforced by RLS)
GRANT SELECT ON TABLE public.books TO anon, authenticated;

-- Allow authenticated users to access only their own rows (enforced by RLS)
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT ON TABLE public.orders TO authenticated;
GRANT SELECT ON TABLE public.order_items TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.favorites TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cart_items TO authenticated;
