import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function AuthModal() {
  const {
    authModalOpen,
    authModalTab,
    setAuthModalTab,
    closeAuthModal,
    signIn,
    signUp,
    isConfigured
  } = useAuth();
  const { showToast } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (!authModalOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }
    if (authModalTab === 'signup' && !name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (authModalTab === 'login') {
        await signIn({ email, password });
        showToast('Welcome back to PageTurner!');
        closeAuthModal();
      } else {
        const res = await signUp({ name, email, password });
        if (res?.session) {
          showToast('Account created! Welcome to PageTurner.');
          closeAuthModal();
        } else {
          setInfoMsg('Account created! Check your email to confirm your address, then sign in.');
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={closeAuthModal}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={closeAuthModal} aria-label="Close">
          ×
        </button>

        <h2 className="wavy-accent red" style={{ fontSize: '26px', marginBottom: '6px' }}>
          {authModalTab === 'login' ? 'Welcome back.' : 'Join PageTurner.'}
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '8px' }}>
          Sign in to save your wishlist, sync your cart, and view your order history.
        </p>

        {!isConfigured && (
          <div className="form-error-msg" style={{ marginTop: '14px' }}>
            Supabase keys missing in <code>client/.env</code>. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to enable login.
          </div>
        )}

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${authModalTab === 'login' ? 'active' : ''}`}
            onClick={() => { setAuthModalTab('login'); setErrorMsg(''); setInfoMsg(''); }}
          >
            Log In
          </button>
          <button
            type="button"
            className={`auth-tab ${authModalTab === 'signup' ? 'active' : ''}`}
            onClick={() => { setAuthModalTab('signup'); setErrorMsg(''); setInfoMsg(''); }}
          >
            Sign Up
          </button>
        </div>

        {errorMsg && <div className="form-error-msg" style={{ marginBottom: '12px' }}>{errorMsg}</div>}
        {infoMsg && <div className="form-success-msg" style={{ marginBottom: '12px' }}>{infoMsg}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {authModalTab === 'signup' && (
            <div className="auth-field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                placeholder="Aditi Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              placeholder="reader@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: '6px' }}>
            {submitting
              ? 'Please wait...'
              : authModalTab === 'login'
              ? 'Log In'
              : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
