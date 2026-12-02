import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { BOOKS_SEED } from '../src/data/booksSeed.js';

// Minimal in-memory Supabase client mock for API integration tests
function createMockSupabase() {
  const db = {
    books: BOOKS_SEED.map(b => ({ ...b })),
    orders: [],
    order_items: [],
    favorites: [],
    cart_items: []
  };

  const tokens = {
    'token-user-1': { id: 'user-1', email: 'aditi@example.com' },
    'token-user-2': { id: 'user-2', email: 'rahul@example.com' }
  };

  function makeQuery(table) {
    const state = {
      filters: [],
      inFilters: [],
      orExpr: null,
      orderBy: [],
      singleMode: null,
      selectFields: '*'
    };

    const builder = {
      select(fields = '*') {
        state.selectFields = fields;
        return builder;
      },
      eq(col, val) {
        state.filters.push(row => row[col] === val);
        return builder;
      },
      in(col, vals) {
        state.inFilters.push(row => vals.includes(row[col]));
        return builder;
      },
      lte(col, val) {
        state.filters.push(row => Number(row[col]) <= Number(val));
        return builder;
      },
      gte(col, val) {
        state.filters.push(row => Number(row[col]) >= Number(val));
        return builder;
      },
      or(expr) {
        state.orExpr = expr;
        return builder;
      },
      order(col, { ascending = true } = {}) {
        state.orderBy.push({ col, ascending });
        return builder;
      },
      maybeSingle() {
        state.singleMode = 'maybe';
        return builder._execSelect();
      },
      single() {
        state.singleMode = 'single';
        return builder._execSelect();
      },
      _applyRows() {
        let rows = [...(db[table] || [])];
        for (const fn of state.filters) rows = rows.filter(fn);
        for (const fn of state.inFilters) rows = rows.filter(fn);
        if (state.orExpr) {
          const match = state.orExpr.match(/ilike\.%([^%]*)%/);
          const term = (match?.[1] || '').toLowerCase();
          rows = rows.filter(
            r => r.title?.toLowerCase().includes(term) || r.author?.toLowerCase().includes(term)
          );
        }
        if (state.orderBy.length) {
          rows.sort((a, b) => {
            for (const { col, ascending } of state.orderBy) {
              if (a[col] === b[col]) continue;
              const cmp = a[col] > b[col] ? 1 : -1;
              return ascending ? cmp : -cmp;
            }
            return 0;
          });
        }
        if (table === 'orders' && state.selectFields.includes('order_items')) {
          rows = rows.map(o => ({
            ...o,
            order_items: db.order_items.filter(i => i.order_id === o.id)
          }));
        }
        if (table === 'favorites' && state.selectFields.includes('books')) {
          rows = rows.map(f => ({
            ...f,
            books: db.books.find(b => b.id === f.book_id) || null
          }));
        }
        if (table === 'cart_items' && state.selectFields.includes('books')) {
          rows = rows.map(c => ({
            ...c,
            books: db.books.find(b => b.id === c.book_id) || null
          }));
        }
        return rows;
      },
      async _execSelect() {
        const rows = builder._applyRows();
        if (state.singleMode === 'maybe') {
          return { data: rows[0] || null, error: null };
        }
        if (state.singleMode === 'single') {
          return rows[0]
            ? { data: rows[0], error: null }
            : { data: null, error: { message: 'Row not found' } };
        }
        return { data: rows, error: null };
      },
      then(resolve, reject) {
        return builder._execSelect().then(resolve, reject);
      },
      insert(payload) {
        const arr = Array.isArray(payload) ? payload : [payload];
        const inserted = arr.map((item, idx) => ({
          id: item.id || `${table}-${db[table].length + idx + 1}`,
          created_at: new Date().toISOString(),
          ...item
        }));
        db[table].push(...inserted);
        return {
          select() {
            return {
              single: async () => ({ data: inserted[0], error: null }),
              then: (resolve) => resolve({ data: inserted, error: null })
            };
          },
          then: (resolve) => resolve({ data: inserted, error: null })
        };
      },
      upsert(payload, { onConflict } = {}) {
        const arr = Array.isArray(payload) ? payload : [payload];
        const keys = (onConflict || 'id').split(',');
        for (const item of arr) {
          const existingIdx = db[table].findIndex(r => keys.every(k => r[k] === item[k]));
          if (existingIdx > -1) {
            db[table][existingIdx] = { ...db[table][existingIdx], ...item };
          } else {
            db[table].push({ id: `${table}-${db[table].length + 1}`, created_at: new Date().toISOString(), ...item });
          }
        }
        return Promise.resolve({ data: arr, error: null });
      },
      delete() {
        const delFilters = [];
        const delChain = {
          eq(col, val) {
            delFilters.push(row => row[col] === val);
            return delChain;
          },
          then(resolve) {
            db[table] = db[table].filter(row => !delFilters.every(fn => fn(row)));
            return resolve({ error: null });
          }
        };
        return delChain;
      }
    };
    return builder;
  }

  return {
    db,
    auth: {
      async getUser(token) {
        const user = tokens[token];
        return user ? { data: { user }, error: null } : { data: { user: null }, error: { message: 'Invalid' } };
      }
    },
    from(table) {
      return makeQuery(table);
    }
  };
}

async function startTestServer() {
  const mockSupabase = createMockSupabase();
  const app = createApp({ supabaseClient: mockSupabase });
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return { server, baseUrl, mockSupabase };
}

test('PageTurner API integration tests', async (t) => {
  const { server, baseUrl, mockSupabase } = await startTestServer();
  t.after(() => server.close());

  await t.test('GET /api/health reports ok and configured', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.supabaseConfigured, true);
  });

  await t.test('GET /api/books returns seeded catalog with filtering & sorting', async () => {
    const allRes = await fetch(`${baseUrl}/api/books`);
    assert.equal(allRes.status, 200);
    const allData = await allRes.json();
    assert.equal(allData.books.length, 57);
    assert.equal(new Set(allData.books.map(b => b.id)).size, 57);

    for (const cat of ['Fiction', 'Mystery & Thriller', 'Academic', 'Non-Fiction', 'Poetry']) {
      const catRes = await fetch(`${baseUrl}/api/books?category=${encodeURIComponent(cat)}`);
      const catData = await catRes.json();
      assert.ok(catData.books.length >= 8, `Expected >= 8 books in ${cat}, got ${catData.books.length}`);
    }

    const indieRes = await fetch(`${baseUrl}/api/books?type=indie&bestseller=true`);
    const indieData = await indieRes.json();
    assert.ok(indieData.books.length > 0);
    assert.ok(indieData.books.every(b => b.book_type === 'indie' && b.is_bestseller));

    const searchRes = await fetch(`${baseUrl}/api/books?search=murakami&sort=price-low`);
    const searchData = await searchRes.json();
    assert.equal(searchData.books.length, 1);
    assert.equal(searchData.books[0].id, 'kafka-on-the-shore');

    const poetrySearch = await fetch(`${baseUrl}/api/books?search=tagore&type=indie`);
    const poetryData = await poetrySearch.json();
    assert.equal(poetryData.books.length, 1);
    assert.equal(poetryData.books[0].id, 'gitanjali');
  });

  await t.test('GET /api/books/:id returns book + New/Thrifted variants', async () => {
    const res = await fetch(`${baseUrl}/api/books/midnight-library`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.book.id, 'midnight-library');
    assert.equal(data.variants.indie.id, 'midnight-library-new');
    assert.equal(data.variants.thrifted.id, 'midnight-library');

    const atomicRes = await fetch(`${baseUrl}/api/books/atomic-habits`);
    assert.equal(atomicRes.status, 200);
    const atomicData = await atomicRes.json();
    assert.equal(atomicData.variants.indie.id, 'atomic-habits');
    assert.equal(atomicData.variants.thrifted.id, 'atomic-habits-thrifted');

    const missing = await fetch(`${baseUrl}/api/books/non-existent-book`);
    assert.equal(missing.status, 404);
  });

  await t.test('POST /api/orders validates input and computes totals server-side', async () => {
    const badRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_name: 'Aditi', items: [] })
    });
    assert.equal(badRes.status, 400);

    // Seed user-1 cart first to ensure checkout clears it
    mockSupabase.db.cart_items.push({ user_id: 'user-1', book_id: 'atomic-habits', quantity: 1 });

    const okRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer token-user-1'
      },
      body: JSON.stringify({
        customer_name: 'Aditi Sharma',
        email: 'aditi@example.com',
        phone: '9876543210',
        shipping_address: '14 Reading Lane',
        city: 'Bangalore',
        state: 'Karnataka',
        postal_code: '560001',
        promo_code: 'COZYREADS',
        items: [
          { bookId: 'atomic-habits', quantity: 1 },
          { bookId: 'midnight-library', quantity: 1 }
        ]
      })
    });

    assert.equal(okRes.status, 201);
    const data = await okRes.json();
    assert.match(data.order.order_number, /^PT-\d{6}$/);
    assert.equal(data.order.user_id, 'user-1');
    assert.equal(data.order.subtotal, 798);
    assert.equal(data.order.discount_amount, 100);
    assert.equal(data.order.shipping_amount, 0);
    assert.equal(data.order.tax_amount, 14);
    assert.equal(data.order.total_amount, 712);
    assert.equal(data.items.length, 2);
    assert.equal(mockSupabase.db.cart_items.length, 0);
  });

  await t.test('Order history enforces authentication and user isolation', async () => {
    const unauth = await fetch(`${baseUrl}/api/orders`);
    assert.equal(unauth.status, 401);

    const user1Res = await fetch(`${baseUrl}/api/orders`, {
      headers: { Authorization: 'Bearer token-user-1' }
    });
    assert.equal(user1Res.status, 200);
    const user1Data = await user1Res.json();
    assert.equal(user1Data.orders.length, 1);

    const user2Res = await fetch(`${baseUrl}/api/orders`, {
      headers: { Authorization: 'Bearer token-user-2' }
    });
    assert.equal(user2Res.status, 200);
    const user2Data = await user2Res.json();
    assert.equal(user2Data.orders.length, 0);

    // User 2 cannot fetch User 1's specific order
    const orderNum = user1Data.orders[0].order_number;
    const forbidden = await fetch(`${baseUrl}/api/orders/${orderNum}`, {
      headers: { Authorization: 'Bearer token-user-2' }
    });
    assert.equal(forbidden.status, 403);
  });

  await t.test('Favorites and Cart endpoints persist per user', async () => {
    const favPost = await fetch(`${baseUrl}/api/favorites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer token-user-1' },
      body: JSON.stringify({ bookId: 'alchemist' })
    });
    assert.equal(favPost.status, 201);

    const favGet = await fetch(`${baseUrl}/api/favorites`, {
      headers: { Authorization: 'Bearer token-user-1' }
    });
    const favData = await favGet.json();
    assert.deepEqual(favData.favoriteIds, ['alchemist']);

    const cartPut = await fetch(`${baseUrl}/api/cart`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer token-user-1' },
      body: JSON.stringify({ items: [{ bookId: 'ikigai', quantity: 2 }] })
    });
    assert.equal(cartPut.status, 200);

    const cartGet = await fetch(`${baseUrl}/api/cart`, {
      headers: { Authorization: 'Bearer token-user-1' }
    });
    const cartData = await cartGet.json();
    assert.equal(cartData.items.length, 1);
    assert.equal(cartData.items[0].id, 'ikigai');
    assert.equal(cartData.items[0].quantity, 2);
  });
});
