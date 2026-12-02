import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { apiRequest } from '../lib/api';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

const CART_KEY = 'pageturner_cart';
const FAV_KEY = 'pageturner_favorites';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function readCartStorage() {
  return readStorage(CART_KEY, [])
    .filter(item => item && typeof item === 'object' && item.id)
    .map(item => ({
      ...item,
      price: Number(item.price) || 0,
      quantity: Math.max(1, Math.min(99, parseInt(item.quantity, 10) || 1))
    }));
}

function readFavoritesStorage() {
  return readStorage(FAV_KEY, []).filter(id => typeof id === 'string' && id.trim().length > 0);
}

export function StoreProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(readCartStorage);
  const [favorites, setFavorites] = useState(readFavoritesStorage);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  const prevUserIdRef = useRef(null);

  function showToast(message) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2800);
  }

  // Persist locally on every change
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites]);

  // Sync cart & favorites with Supabase when user logs in
  useEffect(() => {
    const currentUserId = user?.id || null;
    if (currentUserId && currentUserId !== prevUserIdRef.current) {
      (async () => {
        try {
          const [dbCartRes, dbFavRes] = await Promise.all([
            apiRequest('/api/cart').catch(() => ({ items: [] })),
            apiRequest('/api/favorites').catch(() => ({ favoriteIds: [] }))
          ]);

          // Merge local guest cart with DB cart
          const dbItems = dbCartRes.items || [];
          const localItems = readStorage(CART_KEY, []);
          const mergedMap = new Map();

          for (const item of dbItems) {
            mergedMap.set(item.id, { ...item });
          }
          for (const item of localItems) {
            if (mergedMap.has(item.id)) {
              const existing = mergedMap.get(item.id);
              existing.quantity = Math.min(99, existing.quantity + item.quantity);
            } else {
              mergedMap.set(item.id, { ...item });
            }
          }

          const mergedCart = Array.from(mergedMap.values());
          setCart(mergedCart);
          if (mergedCart.length > 0) {
            await apiRequest('/api/cart', {
              method: 'PUT',
              body: JSON.stringify({
                items: mergedCart.map(i => ({ bookId: i.id, quantity: i.quantity }))
              })
            }).catch(() => {});
          }

          // Merge favorites
          const dbFavs = dbFavRes.favoriteIds || [];
          const localFavs = readStorage(FAV_KEY, []);
          const mergedFavs = Array.from(new Set([...dbFavs, ...localFavs]));
          setFavorites(mergedFavs);

          for (const favId of localFavs) {
            if (!dbFavs.includes(favId)) {
              apiRequest('/api/favorites', {
                method: 'POST',
                body: JSON.stringify({ bookId: favId })
              }).catch(() => {});
            }
          }
        } catch {
          // Keep local state if sync fails
        }
      })();
    }
    prevUserIdRef.current = currentUserId;
  }, [user]);

  function syncCartToServer(nextCart) {
    if (!user) return;
    apiRequest('/api/cart', {
      method: 'PUT',
      body: JSON.stringify({
        items: nextCart.map(i => ({ bookId: i.id, quantity: i.quantity }))
      })
    }).catch(() => {});
  }

  function addToCart(book, qty = 1) {
    const safeQty = Math.max(1, Math.min(99, Number(qty) || 1));
    const typeLabel = book.book_type === 'indie' ? 'New Copy' : 'Thrifted Copy';
    const conditionLabel =
      book.book_type === 'indie' ? 'Indie / New' : `Thrifted / ${book.condition}`;

    setCart(prev => {
      const idx = prev.findIndex(item => item.id === book.id);
      let next;
      if (idx > -1) {
        next = prev.map((item, i) =>
          i === idx
            ? { ...item, quantity: Math.min(99, item.quantity + safeQty) }
            : item
        );
      } else {
        next = [
          ...prev,
          {
            id: book.id,
            title: book.title,
            author: book.author,
            price: Number(book.price),
            cover: book.cover_image,
            type: typeLabel,
            condition: conditionLabel,
            quantity: safeQty
          }
        ];
      }
      syncCartToServer(next);
      return next;
    });

    showToast(`Added "${book.title}" to your cart`);
  }

  function updateQuantity(bookId, nextQty) {
    const parsed = Number(nextQty);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 99) return;
    setCart(prev => {
      const next = prev.map(item =>
        item.id === bookId ? { ...item, quantity: parsed } : item
      );
      syncCartToServer(next);
      return next;
    });
  }

  function removeFromCart(bookId) {
    setCart(prev => {
      const next = prev.filter(item => item.id !== bookId);
      syncCartToServer(next);
      return next;
    });
  }

  function clearCart() {
    setCart([]);
    localStorage.setItem(CART_KEY, '[]');
    if (user) {
      apiRequest('/api/cart', {
        method: 'PUT',
        body: JSON.stringify({ items: [] })
      }).catch(() => {});
    }
  }

  function toggleFavorite(bookId, bookTitle) {
    const exists = favorites.includes(bookId);
    setFavorites(prev =>
      exists ? prev.filter(id => id !== bookId) : [...prev, bookId]
    );

    if (user) {
      if (exists) {
        apiRequest(`/api/favorites/${encodeURIComponent(bookId)}`, {
          method: 'DELETE'
        }).catch(() => {});
      } else {
        apiRequest('/api/favorites', {
          method: 'POST',
          body: JSON.stringify({ bookId })
        }).catch(() => {});
      }
    }

    showToast(
      exists
        ? `Removed${bookTitle ? ` "${bookTitle}"` : ''} from wishlist`
        : `Saved${bookTitle ? ` "${bookTitle}"` : ''} to wishlist`
    );
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        favorites,
        toast,
        showToast,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleFavorite
      }}
    >
      {children}
      {toast && <div className="toast-banner" role="status">{toast}</div>}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
