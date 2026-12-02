import { Router } from 'express';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function generateOrderNumber() {
  return `PT-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function createOrdersRouter(getSupabase, { requireAuth, optionalAuth }) {
  const router = Router();

  // POST /api/orders - validate checkout, calculate totals server-side, persist order + items
  router.post('/', optionalAuth, async (req, res, next) => {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        return res.status(503).json({
          error: 'Supabase is not configured yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to server/.env.',
          setupRequired: true
        });
      }

      const {
        customer_name,
        email,
        phone,
        shipping_address,
        city,
        state,
        postal_code,
        promo_code,
        items
      } = req.body || {};

      // Validate customer & shipping fields
      const requiredFields = {
        customer_name: 'Full name',
        email: 'Email address',
        phone: 'Phone number',
        shipping_address: 'Street address',
        city: 'City',
        state: 'State',
        postal_code: 'PIN / Postal code'
      };

      for (const [field, label] of Object.entries(requiredFields)) {
        if (!req.body?.[field] || !String(req.body[field]).trim()) {
          return res.status(400).json({ error: `${label} is required.` });
        }
      }

      if (!EMAIL_RE.test(String(email).trim())) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Your cart is empty.' });
      }

      // Normalize and validate requested items
      const normalizedItems = [];
      for (const item of items) {
        const bookId = String(item?.bookId || item?.id || '').trim();
        const qty = Number(item?.quantity);
        if (!bookId || !Number.isInteger(qty) || qty < 1 || qty > 99) {
          return res.status(400).json({ error: 'Invalid cart item or quantity.' });
        }
        normalizedItems.push({ bookId, quantity: qty });
      }

      // Look up authoritative prices & stock from Supabase
      const bookIds = [...new Set(normalizedItems.map(i => i.bookId))];
      const { data: dbBooks, error: booksErr } = await supabase
        .from('books')
        .select('*')
        .in('id', bookIds);

      if (booksErr) {
        return res.status(500).json({ error: booksErr.message });
      }

      const bookMap = new Map((dbBooks || []).map(b => [b.id, b]));

      let subtotal = 0;
      const orderItemsPayload = [];

      for (const reqItem of normalizedItems) {
        const book = bookMap.get(reqItem.bookId);
        if (!book) {
          return res.status(400).json({ error: `Book "${reqItem.bookId}" is no longer available.` });
        }
        if (typeof book.stock === 'number' && book.stock < reqItem.quantity) {
          return res.status(400).json({
            error: `Only ${book.stock} copy/copies of "${book.title}" left in stock.`
          });
        }
        subtotal += Number(book.price) * reqItem.quantity;
        orderItemsPayload.push({
          book_id: book.id,
          book_title: book.title,
          book_author: book.author,
          cover_image: book.cover_image,
          book_type: book.book_type,
          condition: book.condition,
          quantity: reqItem.quantity,
          price: Number(book.price)
        });
      }

      // Server-side totals matching original PageTurner rules
      const cleanPromo = promo_code ? String(promo_code).trim().toUpperCase() : null;
      const discount_amount = cleanPromo === 'COZYREADS' ? Math.min(100, subtotal) : 0;
      const shipping_amount = subtotal > 499 || subtotal === 0 ? 0 : 40;
      const tax_amount = subtotal > 0 ? Math.round(subtotal * 0.018) : 0;
      const total_amount = Math.max(0, subtotal - discount_amount) + shipping_amount + tax_amount;

      const orderPayload = {
        order_number: generateOrderNumber(),
        user_id: req.user?.id || null,
        customer_name: String(customer_name).trim(),
        email: String(email).trim(),
        phone: String(phone).trim(),
        shipping_address: String(shipping_address).trim(),
        city: String(city).trim(),
        state: String(state).trim(),
        postal_code: String(postal_code).trim(),
        promo_code: discount_amount > 0 ? cleanPromo : null,
        discount_amount,
        subtotal,
        shipping_amount,
        tax_amount,
        total_amount,
        status: 'Confirmed'
      };

      const { data: createdOrder, error: orderErr } = await supabase
        .from('orders')
        .insert(orderPayload)
        .select()
        .single();

      if (orderErr) {
        return res.status(500).json({ error: orderErr.message });
      }

      const itemsWithOrderId = orderItemsPayload.map(item => ({
        ...item,
        order_id: createdOrder.id
      }));

      const { data: createdItems, error: itemsErr } = await supabase
        .from('order_items')
        .insert(itemsWithOrderId)
        .select();

      if (itemsErr) {
        return res.status(500).json({ error: itemsErr.message });
      }

      // If user is logged in, clear their saved DB cart as well
      if (req.user?.id) {
        await supabase.from('cart_items').delete().eq('user_id', req.user.id);
      }

      return res.status(201).json({
        order: createdOrder,
        items: createdItems || itemsWithOrderId
      });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/orders - fetch logged-in user's order history only
  router.get('/', requireAuth, async (req, res, next) => {
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('user_id', req.user.id)
        .order('created_at', { ascending: false });

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      return res.json({ orders: data || [] });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/orders/:orderNumber - fetch specific order confirmation (enforces ownership if user-owned)
  router.get('/:orderNumber', optionalAuth, async (req, res, next) => {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        return res.status(503).json({ error: 'Supabase is not configured.', setupRequired: true });
      }

      const { orderNumber } = req.params;
      const { data: order, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('order_number', orderNumber)
        .maybeSingle();

      if (error) {
        return res.status(500).json({ error: error.message });
      }
      if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
      }

      if (order.user_id && order.user_id !== req.user?.id) {
        return res.status(403).json({ error: 'You do not have permission to view this order.' });
      }

      return res.json({ order });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
