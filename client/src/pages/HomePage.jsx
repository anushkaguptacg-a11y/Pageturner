import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../lib/api';

export default function HomePage() {
  const { showToast } = useStore();
  const [bestsellers, setBestsellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [setupWarning, setSetupWarning] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest('/api/books?bestseller=true');
        if (active) {
          setBestsellers(data.books || []);
          setSetupWarning('');
        }
      } catch (err) {
        if (active) {
          setSetupWarning(err.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  function handleSubscribe(e) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast('Thank you for subscribing! 📚');
    setNewsletterEmail('');
  }

  return (
    <>
      {setupWarning && (
        <div className="container">
          <div className="setup-notice">
            <strong>Database Setup Needed:</strong> {setupWarning}
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <div className="badge-tag">
              <svg viewBox="0 0 24 24">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              Curated Selection
            </div>
            <h1>
              Books that<br />feel like <span className="home-word wavy-accent red">home.</span>
            </h1>
            <p className="hero-subtitle">
              Indie gems. Thrifted treasures. Discover stories that stay with you long after the final page.
            </p>
            <div>
              <Link to="/books" className="btn btn-primary btn-arrow" id="explore-collection-btn">
                Explore Collection
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="hero-image-wrapper">
            <img src="/assets/hero_books.png" alt="Stack of books next to a teacup with steam and dried flowers" />
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="features-bar">
        <div className="container features-grid">
          <div className="feature-item">
            <div className="feature-icon-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <div className="feature-info">
              <h4>Handpicked</h4>
              <p>with love</p>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <div className="feature-info">
              <h4>New &amp;</h4>
              <p>Thrifted</p>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <line x1="12" y1="4" x2="12" y2="20" />
                <line x1="2" y1="12" x2="22" y2="12" />
              </svg>
            </div>
            <div className="feature-info">
              <h4>Great prices</h4>
              <p>always</p>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </div>
            <div className="feature-info">
              <h4>Safe packaging</h4>
              <p>&amp; fast delivery</p>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="container" style={{ padding: '80px 0 40px' }}>
        <div className="section-header">
          <h2 className="section-title">Best Sellers</h2>
          <Link to="/books" className="view-all-link">
            View all
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--color-text-muted)', padding: '24px 0' }}>Loading bestsellers from catalog...</p>
        ) : (
          <div className="book-grid" id="bestsellers-grid">
            {bestsellers.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* Browse Collections */}
      <section className="container" style={{ padding: '40px 0' }}>
        <div className="section-header" style={{ justifyContent: 'center', marginBottom: '20px' }}>
          <h2 className="section-title wavy-accent brown" style={{ textAlign: 'center', border: 'none' }}>
            Browse Collections
          </h2>
        </div>
        <div className="collections-grid">
          <div className="collection-card indie">
            <div className="collection-content">
              <h3>Indie Books</h3>
              <p>Original stories. Unique voices. Discover the latest from independent authors.</p>
              <Link to="/books?type=indie" className="btn btn-secondary btn-arrow">
                Explore Indie
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="collection-card thrifted">
            <div className="collection-content">
              <h3>Thrifted Books</h3>
              <p>Loved by others, ready for you. Pre-loved stories starting new journeys.</p>
              <Link to="/books?type=thrifted" className="btn btn-secondary btn-arrow">
                Explore Thrifted
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Join community newsletter banner */}
      <section className="container">
        <div className="newsletter-banner">
          <div className="newsletter-text">
            <h3>
              Join our reader community
              <svg viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </h3>
            <p>Get updates on new arrivals, offers &amp; more.</p>
          </div>
          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="Enter your email"
              aria-label="Email address"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
