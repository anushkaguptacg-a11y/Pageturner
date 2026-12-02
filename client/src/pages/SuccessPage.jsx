import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

export default function SuccessPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const orderNumberParam = searchParams.get('order');

  const [order, setOrder] = useState(() => {
    if (location.state?.order) return location.state.order;
    try {
      const saved = localStorage.getItem('pageturner_last_order');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Re-fetch from backend when refreshing with ?order=PT-xxxxxx
  useEffect(() => {
    if (!orderNumberParam) return;
    let active = true;
    apiRequest(`/api/orders/${encodeURIComponent(orderNumberParam)}`)
      .then((res) => {
        if (active && res.order) {
          setOrder(res.order);
          localStorage.setItem('pageturner_last_order', JSON.stringify(res.order));
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, [orderNumberParam, user]);

  const displayOrderNumber = order?.order_number || orderNumberParam || 'PT-000000';
  const displayTotal = order?.total_amount !== undefined
    ? `₹${Number(order.total_amount).toFixed(2)}`
    : '₹0.00';

  return (
    <main className="container">
      <div className="success-card">
        <div className="success-icon-wrapper">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <h1 className="wavy-accent red">Order Confirmed!</h1>
        <p>
          Thank you for your order! We are preparing your books for their new home.
          {order?.email && (
            <>
              {' '}Confirmation sent to <strong>{order.email}</strong>.
            </>
          )}
        </p>

        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase', marginTop: '8px' }}>
          Your Order Number
        </span>
        <div className="order-number-box" id="success-order-number">
          {displayOrderNumber}
        </div>

        <p id="success-order-total" style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '15px', marginTop: '-4px' }}>
          Order Total: {displayTotal}
        </p>

        {order && (
          <div
            style={{
              fontSize: '12px',
              backgroundColor: 'var(--color-bg-base)',
              padding: '14px 20px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--ink-05)',
              textAlign: 'left',
              width: '100%',
              maxWidth: '420px',
              marginTop: '6px'
            }}
          >
            <strong style={{ display: 'block', marginBottom: '6px', color: 'var(--color-text-main)' }}>
              Shipping to:
            </strong>
            <span style={{ display: 'block', fontWeight: 600 }}>{order.customer_name}</span>
            <span style={{ color: 'var(--color-text-muted)', display: 'block' }}>
              {order.shipping_address}, {order.city}, {order.state} {order.postal_code}
            </span>
            <span style={{ display: 'block', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              Phone: {order.phone}
            </span>

            {Array.isArray(order.order_items) && order.order_items.length > 0 && (
              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed var(--ink-10)' }}>
                <strong style={{ display: 'block', marginBottom: '6px', color: 'var(--color-text-main)' }}>
                  Items Ordered:
                </strong>
                {order.order_items.map((item, idx) => (
                  <div key={item.id || idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>
                      {item.book_title} × {item.quantity}
                    </span>
                    <span style={{ fontWeight: 600 }}>₹{Number(item.price) * item.quantity}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="success-actions" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/books" className="btn btn-primary">
            Continue Shopping
          </Link>
          {user && (
            <Link to="/orders" className="btn btn-secondary">
              View Order History
            </Link>
          )}
          <Link to="/" className="btn btn-outline-dark">
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
