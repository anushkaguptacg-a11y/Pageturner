import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../lib/api';

export default function OrdersPage() {
  const { user, displayName, loading: authLoading, openAuthModal, signOut } = useAuth();
  const { showToast } = useStore();

  const [orders, setOrders] = useState([]);
  const [favoriteBooks, setFavoriteBooks] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setFavoriteBooks([]);
      return;
    }

    let active = true;
    setLoadingData(true);
    (async () => {
      try {
        const [ordersRes, favsRes] = await Promise.all([
          apiRequest('/api/orders'),
          apiRequest('/api/favorites').catch(() => ({ books: [] }))
        ]);
        if (!active) return;
        setOrders(ordersRes.orders || []);
        setFavoriteBooks(favsRes.books || []);
        setErrorMsg('');
      } catch (err) {
        if (active) setErrorMsg(err.message);
      } finally {
        if (active) setLoadingData(false);
      }
    })();

    return () => { active = false; };
  }, [user]);

  async function handleLogout() {
    try {
      await signOut();
      showToast('Logged out of PageTurner');
    } catch (err) {
      showToast(err.message || 'Logout failed');
    }
  }

  if (authLoading) {
    return (
      <main className="container" style={{ padding: '60px 24px', textAlign: 'center' }}>
        Checking session...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="container">
        <div className="success-card" style={{ marginTop: '48px' }}>
          <h1 className="wavy-accent red">Your PageTurner Account</h1>
          <p>
            Log in or create an account to view your past orders, track deliveries, and keep your wishlist synced.
          </p>
          <div className="success-actions">
            <button type="button" className="btn btn-primary" onClick={() => openAuthModal('login')}>
              Log In
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => openAuthModal('signup')}>
              Sign Up
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="account-header">
        <div>
          <h1 className="wavy-accent red" style={{ fontSize: '34px' }}>
            Hello, {displayName}.
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '8px' }}>
            Signed in as <strong>{user.email}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/books" className="btn btn-secondary">
            Browse Books
          </Link>
          <button type="button" className="btn btn-outline-dark" id="logout-btn" onClick={handleLogout}>
            Log Out
          </button>
        </div>
      </div>

      {errorMsg && <div className="form-error-msg" style={{ marginBottom: '24px' }}>{errorMsg}</div>}

      <section style={{ marginBottom: '60px' }}>
        <div className="section-header" style={{ marginBottom: '24px' }}>
          <h2 className="section-title" style={{ fontSize: '26px' }}>Order History</h2>
        </div>

        {loadingData ? (
          <p style={{ color: 'var(--color-text-muted)' }}>Loading your orders...</p>
        ) : orders.length === 0 ? (
          <div className="checkout-card-section" style={{ textAlign: 'center', padding: '40px' }}>
            <h3>No orders yet</h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: '8px 0 18px' }}>
              Your completed PageTurner orders will appear right here.
            </p>
            <Link to="/books" className="btn btn-primary">
              Start Exploring
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div className="order-history-card" key={order.id}>
                <div className="order-history-top">
                  <div>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '15px' }}>
                      {order.order_number}
                    </span>
                    <span style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                      Placed on {new Date(order.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span className="order-status-pill">{order.status}</span>
                    <span style={{ fontWeight: 800, fontSize: '16px', color: 'var(--color-primary)' }}>
                      ₹{Number(order.total_amount).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="order-history-items">
                  {(order.order_items || []).map((item) => (
                    <div className="order-history-item" key={item.id}>
                      <span>
                        <strong>{item.book_title}</strong> ({item.condition}) × {item.quantity}
                      </span>
                      <span style={{ fontWeight: 600 }}>₹{Number(item.price) * item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {favoriteBooks.length > 0 && (
        <section style={{ marginBottom: '80px' }}>
          <div className="section-header" style={{ marginBottom: '24px' }}>
            <h2 className="section-title" style={{ fontSize: '26px' }}>Saved Wishlist</h2>
          </div>
          <div className="book-grid">
            {favoriteBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
