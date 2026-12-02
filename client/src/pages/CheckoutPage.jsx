import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FallbackCover } from '../components/BookCard';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../lib/api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user, displayName, openAuthModal } = useAuth();
  const { cart, updateQuantity, removeFromCart, clearCart, showToast } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [discount, setDiscount] = useState(0);

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [brokenImages, setBrokenImages] = useState({});

  // Prefill name and email for logged-in users
  useEffect(() => {
    if (user) {
      if (!customerName && displayName) setCustomerName(displayName);
      if (!email && user.email) setEmail(user.email);
    }
  }, [user, displayName]); // eslint-disable-line react-hooks/exhaustive-deps

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 499 || subtotal === 0 ? 0 : 40;
  const tax = subtotal > 0 ? Math.round(subtotal * 0.018) : 0;
  const effectiveDiscount = subtotal > 0 ? Math.min(discount, subtotal) : 0;
  const total = subtotal > 0 ? Math.max(0, subtotal - effectiveDiscount) + shipping + tax : 0;

  function handleApplyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (code === 'COZYREADS') {
      setDiscount(100);
      setAppliedPromo('COZYREADS');
      showToast('Promo code applied: ₹100 off your order! 🎉');
    } else {
      setDiscount(0);
      setAppliedPromo('');
      showToast("Invalid promo code. Try 'COZYREADS'!");
    }
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setFormError('');

    if (cart.length === 0) {
      setFormError('Your cart is empty.');
      return;
    }

    if (
      !customerName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !postalCode.trim()
    ) {
      setFormError('Please fill in all required shipping and contact fields.');
      return;
    }

    if (!EMAIL_RE.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: customerName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          shipping_address: address.trim(),
          city: city.trim(),
          state: stateName.trim(),
          postal_code: postalCode.trim(),
          promo_code: appliedPromo || undefined,
          items: cart.map((item) => ({
            bookId: item.id,
            quantity: item.quantity
          }))
        })
      });

      const orderSummary = {
        ...response.order,
        order_items: response.items || []
      };

      localStorage.setItem('pageturner_last_order', JSON.stringify(orderSummary));
      clearCart();
      navigate(`/success?order=${encodeURIComponent(orderSummary.order_number)}`, {
        state: { order: orderSummary }
      });
    } catch (err) {
      setFormError(err.message || 'Could not place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container" style={{ paddingTop: '40px' }}>
      <div className="checkout-layout">
        {/* Left Column: Order details */}
        <div className="checkout-main-col">
          <div className="checkout-header-block">
            <h1 className="wavy-accent red">Complete your order.</h1>
            <p>
              You&apos;re just one step away from welcoming new stories into your home. Each book is packed with sustainable materials and love.
            </p>
          </div>

          {!user && (
            <div className="checkout-auth-banner">
              <span>
                <strong>Have an account?</strong> Sign in so this order is saved to your Order History.
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 14px', fontSize: '12px' }}
                onClick={() => openAuthModal('login')}
              >
                Log In / Sign Up
              </button>
            </div>
          )}

          {/* Selections Card */}
          <div className="checkout-card-section">
            <div className="checkout-section-header">
              <h2 className="checkout-section-title">Your Selections</h2>
              <Link to="/books" className="edit-link">
                Browse More
              </Link>
            </div>

            <div className="cart-items-list" id="checkout-items-list">
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-muted)' }}>
                  <h3>Your selections cart is empty</h3>
                  <p style={{ marginTop: '8px' }}>Explore our catalog to add books to your shelf.</p>
                  <Link to="/books" className="btn btn-primary" style={{ marginTop: '16px' }}>
                    Browse Books
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <div className="cart-item-image">
                      {brokenImages[item.id] ? (
                        <FallbackCover title={item.title} author={item.author} />
                      ) : (
                        <img
                          src={item.cover}
                          alt={item.title}
                          onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
                        />
                      )}
                    </div>

                    <div className="cart-item-details">
                      <div className="cart-item-meta-top">
                        <div>
                          <h4 className="cart-item-title">{item.title}</h4>
                          <span className="cart-item-author">{item.author}</span>
                        </div>
                        <span className="cart-item-price">₹{item.price * item.quantity}</span>
                      </div>

                      <div className="cart-item-meta-bottom">
                        <span className="cart-item-badge">{item.condition}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="qty-stepper" aria-label={`Quantity for ${item.title}`}>
                            <button
                              type="button"
                              className="qty-btn"
                              disabled={item.quantity <= 1}
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="qty-value">{item.quantity}</span>
                            <button
                              type="button"
                              className="qty-btn"
                              disabled={item.quantity >= 99}
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            className="cart-item-remove-btn"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Promo Code Section */}
          <div className="checkout-card-section">
            <div className="checkout-section-header">
              <h2 className="checkout-section-title">Have a promo code?</h2>
              {appliedPromo && (
                <span style={{ fontSize: '12px', color: '#059669', fontWeight: 700 }}>
                  {appliedPromo} Applied (−₹{effectiveDiscount})
                </span>
              )}
            </div>
            <div className="promo-box">
              <input
                type="text"
                id="promo-input"
                placeholder="Enter code (e.g. COZYREADS)"
                aria-label="Promo code"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button type="button" className="btn" id="promo-btn" onClick={handleApplyPromo}>
                Apply
              </button>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="checkout-trust-grid">
            <div className="checkout-trust-card green">
              <div className="checkout-trust-header">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <span>Handpicked with love</span>
              </div>
              <p className="checkout-trust-text">
                Each thrifted gem is inspected for quality. We only sell books we&apos;d keep on our own shelves.
              </p>
            </div>

            <div className="checkout-trust-card lavender">
              <div className="checkout-trust-header">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                </svg>
                <span>Safe packaging</span>
              </div>
              <p className="checkout-trust-text">
                Plastic-free, book-safe packaging that protects corners and preserves the magic inside.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Sidebar Summaries & Shipping Form */}
        <div>
          <form className="checkout-sidebar-card" onSubmit={handlePlaceOrder} noValidate>
            <div className="secure-header">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>Secure Checkout</span>
            </div>

            {/* Shipping Details Block */}
            <div className="checkout-detail-group">
              <span className="checkout-detail-title">Shipping Details</span>
              <div className="checkout-detail-box" id="shipping-details-box">
                <input
                  type="text"
                  id="shipping-name"
                  placeholder="Full Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
                <input
                  type="email"
                  id="shipping-email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <input
                  type="tel"
                  id="shipping-phone"
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <input
                  type="text"
                  id="shipping-address"
                  placeholder="Street Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
                <div className="checkout-grid-2">
                  <input
                    type="text"
                    id="shipping-city"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    id="shipping-state"
                    placeholder="State"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    required
                  />
                </div>
                <input
                  type="text"
                  id="shipping-postal"
                  placeholder="PIN / Postal Code"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Payment Details Block (Clearly Simulated Demo Step) */}
            <div className="checkout-detail-group">
              <span className="checkout-detail-title">Payment Method (Demo Simulation)</span>
              <div className="checkout-detail-box payment">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
                <span>Simulated Demo Card — Visa ending in 4242</span>
              </div>
            </div>

            {/* Price Summaries */}
            <div className="checkout-summary-list">
              <div className="checkout-summary-row">
                <span style={{ color: 'var(--color-text-muted)' }}>Subtotal</span>
                <span id="checkout-subtotal">₹{subtotal.toFixed(2)}</span>
              </div>
              {effectiveDiscount > 0 && (
                <div className="checkout-summary-row">
                  <span style={{ color: '#059669' }}>Promo ({appliedPromo})</span>
                  <span style={{ color: '#059669', fontWeight: 600 }}>−₹{effectiveDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="checkout-summary-row">
                <span style={{ color: 'var(--color-text-muted)' }}>Shipping</span>
                <span style={{ color: '#10B981', fontWeight: 600 }} id="checkout-shipping">
                  {shipping === 0 ? 'FREE' : `₹${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="checkout-summary-row">
                <span style={{ color: 'var(--color-text-muted)' }}>Estimated Tax</span>
                <span id="checkout-tax">₹{tax.toFixed(2)}</span>
              </div>
              <div className="checkout-summary-row total">
                <span>Total</span>
                <span id="checkout-total">₹{total.toFixed(2)}</span>
              </div>
            </div>

            {formError && <div className="form-error-msg">{formError}</div>}

            <button
              type="submit"
              className="btn btn-primary btn-arrow"
              id="place-order-btn"
              disabled={cart.length === 0 || submitting}
            >
              {submitting ? 'Placing Order...' : 'Place Order'}
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>

            <div className="checkout-sidebar-footer">
              <div className="eco-badges-mini">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="3" width="15" height="13" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 3.58-1 9.58A7 7 0 0 1 11 20z" />
                </svg>
              </div>
              <span className="delivery-date-text">Estimated delivery within 3–5 business days</span>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
