import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Header() {
  const { user, displayName, openAuthModal } = useAuth();
  const { cartCount } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');

  const typeParam = searchParams.get('type');
  const pathname = location.pathname;

  function handleSearchKeyDown(e) {
    if (e.key === 'Enter' && searchText.trim()) {
      navigate(`/books?search=${encodeURIComponent(searchText.trim())}`);
    }
  }

  const isHome = pathname === '/';
  const isBooks = pathname === '/books' || pathname === '/thrifted.html';
  const isIndieActive = isBooks && typeParam === 'indie';
  const isThriftedActive = isBooks && typeParam === 'thrifted';
  const isCheckout = pathname === '/checkout' || pathname === '/checkout.html';

  return (
    <header>
      <div className="container nav-container">
        <Link to="/" className="logo" id="header-logo">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <div>
            <span>PageTurner</span>
            <span className="subtext">Books, stories, you.</span>
          </div>
        </Link>

        <ul className="nav-links">
          <li>
            <Link to="/" className={isHome ? 'active' : ''}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/books?type=indie" className={isIndieActive ? 'active' : ''}>
              Indie Books
            </Link>
          </li>
          <li>
            <Link to="/books?type=thrifted" className={isThriftedActive ? 'active' : ''}>
              Thrifted Books
            </Link>
          </li>
          <li>
            <Link to="/books" className={isBooks && !typeParam ? 'active' : ''}>
              All Books
            </Link>
          </li>
          <li>
            <Link to="/checkout" className={isCheckout ? 'active' : ''}>
              Contact
            </Link>
          </li>
        </ul>

        <div className="header-actions">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search books, authors..."
              aria-label="Search books"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                if (searchText.trim()) {
                  navigate(`/books?search=${encodeURIComponent(searchText.trim())}`);
                }
              }}
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>

          <Link to="/checkout" className="icon-btn" id="cart-button" title="View Cart">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {user ? (
            <Link
              to="/orders"
              className="user-pill-btn"
              title="Account & Order History"
              id="account-nav-btn"
            >
              <span className="user-avatar-dot">
                {displayName.slice(0, 2).toUpperCase() || 'PT'}
              </span>
              <span>Orders</span>
            </Link>
          ) : (
            <button
              type="button"
              className="icon-btn"
              title="Sign In / Sign Up"
              id="auth-open-btn"
              onClick={() => openAuthModal('login')}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
