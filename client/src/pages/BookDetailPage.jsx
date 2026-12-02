import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { FallbackCover } from '../components/BookCard';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../lib/api';

function StarsRow() {
  return (
    <div className="stars">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

export default function BookDetailPage() {
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const bookId = paramId || searchParams.get('id') || 'midnight-library';

  const { favorites, toggleFavorite, addToCart, showToast } = useStore();
  const [book, setBook] = useState(null);
  const [variants, setVariants] = useState({ indie: null, thrifted: null });
  const [selectedType, setSelectedType] = useState('indie');
  const [activeThumb, setActiveThumb] = useState(0);
  const [mainImgError, setMainImgError] = useState(false);
  const [showMoreDesc, setShowMoreDesc] = useState(false);
  const [addedBtn, setAddedBtn] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setMainImgError(false);
    setActiveThumb(0);
    setShowMoreDesc(false);

    (async () => {
      try {
        const data = await apiRequest(`/api/books/${encodeURIComponent(bookId)}`);
        if (!active) return;
        setBook(data.book);
        setVariants(data.variants || { indie: null, thrifted: null });
        setSelectedType(data.variants?.indie ? 'indie' : 'thrifted');
        setErrorMsg('');
      } catch (err) {
        if (active) setErrorMsg(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };
  }, [bookId]);

  if (loading) {
    return (
      <main className="container" style={{ padding: '80px 24px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        Loading book details...
      </main>
    );
  }

  if (errorMsg || !book) {
    return (
      <main className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Could not load book</h2>
        <p style={{ color: 'var(--color-text-muted)', margin: '12px 0 24px' }}>{errorMsg || 'Book not found.'}</p>
        <Link to="/books" className="btn btn-primary">Back to Catalog</Link>
      </main>
    );
  }

  const newVariant = variants.indie;
  const thriftedVariant = variants.thrifted;
  const isFav = favorites.includes(book.id);
  const thumbs = [book.cover_image, '/assets/hero_books.png'];
  const currentImg = thumbs[activeThumb] || book.cover_image;

  function handleAddVariant(variant, key) {
    if (!variant) return;
    addToCart(variant, 1);
    setAddedBtn(key);
    setTimeout(() => setAddedBtn(''), 1400);
  }

  const isMattHaig = book.author.toLowerCase().includes('matt haig');

  return (
    <main className="container">
      {/* Breadcrumbs */}
      <div className="breadcrumbs">
        <Link to="/">Home</Link>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
        <Link to={`/books?type=${book.book_type}`}>
          {book.book_type === 'indie' ? 'Indie Books' : 'Thrifted Books'}
        </Link>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
        <span id="breadcrumb-book-title">{book.title}</span>
      </div>

      {/* Product Layout Grid */}
      <div className="product-detail-grid">
        {/* Left Column: Gallery */}
        <div className="product-gallery">
          <div className="main-image-wrapper">
            {(mainImgError || !currentImg) && activeThumb === 0 ? (
              <FallbackCover title={book.title} author={book.author} />
            ) : (
              <img
                id="detail-main-img"
                src={currentImg}
                alt={`${book.title} Cover`}
                onError={() => setMainImgError(true)}
              />
            )}
            <button
              type="button"
              className={`favorite-detail-btn ${isFav ? 'active' : ''}`}
              id="detail-fav-btn"
              title="Add to Wishlist"
              onClick={() => toggleFavorite(book.id, book.title)}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>
          </div>

          <div className="product-gallery-thumbs">
            {thumbs.map((src, idx) => (
              <div
                key={idx}
                className={`thumb-wrapper ${activeThumb === idx ? 'active' : ''}`}
                onClick={() => { setActiveThumb(idx); setMainImgError(false); }}
              >
                <img src={src} alt={`Thumbnail ${idx + 1}`} />
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Product Info */}
        <div className="product-info-col">
          <div
            className="badge-tag"
            style={{
              backgroundColor: 'var(--color-accent-green-bg)',
              color: 'var(--color-accent-green-text)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)'
            }}
          >
            {book.category} • EDITOR&apos;S PICK
          </div>

          <h1 className="product-title" id="detail-title">{book.title}</h1>
          <span className="product-author" id="detail-author">by {book.author}</span>

          <div className="rating-container">
            <StarsRow />
            <span id="detail-rating-text">
              {book.rating} ({Number(book.review_count).toLocaleString()} Reviews)
            </span>
          </div>

          <div className="product-description">
            <p id="desc-text">
              {book.description}
              {showMoreDesc &&
                ' Every PageTurner selection is packaged in eco-friendly materials and checked by hand before leaving our shelves.'}
            </p>
            {!showMoreDesc && (
              <div className="read-more-link" onClick={() => setShowMoreDesc(true)}>
                Read more description
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            )}
          </div>

          {/* Buy Options Panel */}
          <div className="purchase-options">
            {/* Option New Copy */}
            <div
              className={`purchase-card new-card ${selectedType === 'indie' && newVariant ? 'active' : ''}`}
              id="new-purchase-card"
              style={!newVariant ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
              onClick={() => newVariant && setSelectedType('indie')}
            >
              <div className="purchase-info-left">
                <span className="purchase-label-badge">NEW COPY</span>
                <div className="purchase-price-tag">
                  <span className="purchase-price" id="new-card-price">
                    {newVariant ? `₹${newVariant.price}` : 'Out of Stock'}
                  </span>
                </div>
                <div className="purchase-details">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>{newVariant ? 'Hardcover, First Edition' : 'Out of Stock'}</span>
                </div>
              </div>
              {newVariant && (
                <button
                  type="button"
                  className="btn btn-primary"
                  id="new-copy-add-btn"
                  disabled={addedBtn === 'new'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddVariant(newVariant, 'new');
                  }}
                >
                  {addedBtn === 'new' ? 'Added! ✓' : 'Add New to Cart'}
                </button>
              )}
            </div>

            {/* Option Thrifted Copy */}
            <div
              className={`purchase-card thrifted-card ${selectedType === 'thrifted' && thriftedVariant ? 'active' : ''}`}
              id="thrifted-purchase-card"
              style={!thriftedVariant ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
              onClick={() => thriftedVariant && setSelectedType('thrifted')}
            >
              <div className="purchase-info-left">
                <span className="purchase-label-badge">THRIFTED</span>
                <div className="purchase-price-tag">
                  <span className="purchase-price" id="thrifted-card-price">
                    {thriftedVariant ? `₹${thriftedVariant.price}` : 'Out of Stock'}
                  </span>
                </div>
                <div className="purchase-details">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="17 1 21 5 17 9" />
                    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                    <polyline points="7 23 3 19 7 15" />
                    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                  </svg>
                  <span>
                    {thriftedVariant ? `${thriftedVariant.condition}, Paperback` : 'Out of Stock'}
                  </span>
                </div>
              </div>
              {thriftedVariant && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  id="thrifted-copy-add-btn"
                  style={{
                    borderColor: 'var(--color-accent-brown-text)',
                    color: 'var(--color-accent-brown-text)'
                  }}
                  disabled={addedBtn === 'thrifted'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddVariant(thriftedVariant, 'thrifted');
                  }}
                >
                  {addedBtn === 'thrifted' ? 'Added! ✓' : 'Add Thrifted to Cart'}
                </button>
              )}
            </div>
          </div>

          {/* Delivery trust items */}
          <div className="trust-badges-bar">
            <div className="trust-badge-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              <span>Free delivery over ₹499</span>
            </div>
            <div className="trust-badge-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span>Eco-friendly packaging</span>
            </div>
            <div className="trust-badge-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
              </svg>
              <span>7-day easy returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* About The Author */}
      <section className="about-author-section">
        <h3 className="author-header wavy-accent brown">About the Author</h3>
        <div className="author-layout">
          <div className="author-photo-wrapper">
            <img
              src={isMattHaig ? '/assets/author_matt.png' : book.cover_image}
              alt={`${book.author} portrait`}
            />
          </div>
          <div className="author-bio-col">
            <span className="author-bio-name">{book.author}</span>
            <p className="author-bio-text">
              {isMattHaig
                ? 'Matt Haig is the internationally bestselling author of the memoir Reasons to Stay Alive, along with six highly acclaimed novels, including How to Stop Time and The Midnight Library. His work has been translated into over forty languages and has sold millions of copies worldwide.'
                : `${book.author} is a celebrated storyteller featured in PageTurner's curated collection. Explore more titles by ${book.author} across our indie and thrifted shelves.`}
            </p>
            <div className="author-actions">
              <Link to={`/books?search=${encodeURIComponent(book.author)}`} className="btn btn-secondary btn-arrow">
                View all books
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
              <button
                type="button"
                className="btn btn-outline-dark"
                onClick={() => showToast(`You are now following ${book.author}! 🔔`)}
              >
                Follow Author
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Reader Reviews */}
      <section className="reviews-section">
        <div className="reviews-header-row">
          <div className="reviews-title-block">
            <h3>
              Reader Reviews
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" style={{ color: '#F59E0B', marginLeft: '4px' }}>
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </h3>
            <p>Join the conversation with our community of 1,200+ readers.</p>
          </div>
        </div>

        <div className="reviews-grid">
          <div className="review-card">
            <div className="review-top-row">
              <StarsRow />
              <span className="review-date">Oct 12, 2023</span>
            </div>
            <p className="review-text">
              &ldquo;A life-changing read. This book found me exactly when I needed it. The writing stays with you long after the last chapter.&rdquo;
            </p>
            <div className="review-user-row">
              <div className="user-avatar-circle">AS</div>
              <span className="user-name-text">Ananya S.</span>
            </div>
          </div>

          <div className="review-card">
            <div className="review-top-row">
              <StarsRow />
              <span className="review-date">Nov 5, 2023</span>
            </div>
            <p className="review-text">
              &ldquo;I bought the thrifted version and it was in excellent condition. Packaging was plastic-free and thoughtful.&rdquo;
            </p>
            <div className="review-user-row">
              <div className="user-avatar-circle">RK</div>
              <span className="user-name-text">Rahul K.</span>
            </div>
          </div>

          <div className="review-card">
            <div className="review-top-row">
              <StarsRow />
              <span className="review-date">Dec 20, 2023</span>
            </div>
            <p className="review-text">
              &ldquo;Simply magical. Fast shipping from PageTurner too — felt like receiving a parcel from a neighborhood bookstore.&rdquo;
            </p>
            <div className="review-user-row">
              <div className="user-avatar-circle">SM</div>
              <span className="user-name-text">Sarah M.</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
