import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BookCard from '../components/BookCard';
import { apiRequest } from '../lib/api';

const ALL_CATEGORIES = ['Fiction', 'Non-Fiction', 'Mystery & Thriller', 'Academic', 'Poetry'];
const PAGE_SIZE = 12;

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const typeParam = searchParams.get('type'); // 'indie' | 'thrifted' | null (all)
  const searchQuery = searchParams.get('search') || '';
  const categoryParam = searchParams.get('category');

  const [selectedCategories, setSelectedCategories] = useState(
    categoryParam ? [categoryParam] : ALL_CATEGORIES
  );
  const [condition, setCondition] = useState('All Thrifted');
  const [maxPrice, setMaxPrice] = useState(800);
  const [minRating, setMinRating] = useState('');
  const [sort, setSort] = useState('bestseller');
  const [currentPage, setCurrentPage] = useState(1);

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Sync category URL param if navigated with ?category=
  useEffect(() => {
    if (categoryParam) {
      setSelectedCategories([categoryParam]);
    } else {
      setSelectedCategories(ALL_CATEGORIES);
    }
    setCurrentPage(1);
  }, [categoryParam, typeParam, searchQuery]);

  // Fetch filtered books from backend API
  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (typeParam === 'indie' || typeParam === 'thrifted') {
          params.set('type', typeParam);
        }
        if (searchQuery.trim()) {
          params.set('search', searchQuery.trim());
        }
        if (selectedCategories.length === 0) {
          params.set('category', 'none');
        } else if (selectedCategories.length < ALL_CATEGORIES.length) {
          params.set('category', selectedCategories.join(','));
        }
        if (typeParam !== 'indie' && condition !== 'All Thrifted') {
          params.set('condition', condition);
        }
        params.set('maxPrice', String(maxPrice));
        if (minRating) {
          params.set('minRating', minRating);
        }
        params.set('sort', sort);

        const data = await apiRequest(`/api/books?${params.toString()}`);
        if (active) {
          setBooks(data.books || []);
          setErrorMsg('');
          setCurrentPage(1);
        }
      } catch (err) {
        if (active) {
          setErrorMsg(err.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };
  }, [typeParam, searchQuery, selectedCategories, condition, maxPrice, minRating, sort]);

  function toggleCategory(cat) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  const isIndie = typeParam === 'indie';
  const isThrifted = typeParam === 'thrifted';
  const bannerVariant = isIndie ? 'indie' : 'thrifted';
  const bannerTitle = isIndie
    ? 'Indie Gems'
    : isThrifted
    ? 'Thrifted Treasures'
    : 'All Books';
  const bannerDescription = isIndie
    ? 'Original stories. Unique voices. Discover the latest from independent authors.'
    : isThrifted
    ? 'Pre-loved stories waiting for their next chapter. Each book is inspected for quality and priced for discovery.'
    : 'Browse our complete collection of indie new releases and carefully inspected thrifted treasures.';
  const typeLabel = isIndie ? 'Indie Books' : isThrifted ? 'Thrifted Books' : 'All Books';

  const totalPages = Math.max(1, Math.ceil(books.length / PAGE_SIZE));
  const paginatedBooks = books.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <main className="container" style={{ paddingTop: '40px' }}>
      {/* Listing Header Banner */}
      <div className={`listing-header-banner ${bannerVariant}`}>
        <h1 className={`wavy-accent ${isIndie ? 'red' : 'brown'}`}>{bannerTitle}</h1>
        <p style={{ marginTop: '12px' }}>{bannerDescription}</p>
        {searchQuery && (
          <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600 }}>
              Search results for &ldquo;{searchQuery}&rdquo;
            </span>
            <button
              type="button"
              className="btn btn-outline-dark"
              style={{ padding: '4px 12px', fontSize: '12px' }}
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.delete('search');
                setSearchParams(next);
              }}
            >
              Clear Search
            </button>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="setup-notice" style={{ marginBottom: '24px' }}>
          <strong>Unable to load books:</strong> {errorMsg}
        </div>
      )}

      {/* Main Listing Layout */}
      <div className="listing-layout">
        {/* Sidebar Filters */}
        <aside className="filters-sidebar">
          {/* Collection Type Quick Switch */}
          <div className="filter-group">
            <h3 className="filter-title">Collection</h3>
            <div className="filter-options-list">
              {[
                { label: 'All Books', value: '' },
                { label: 'Indie Books (New)', value: 'indie' },
                { label: 'Thrifted Treasures', value: 'thrifted' }
              ].map((opt) => (
                <label className="radio-label" key={opt.label}>
                  <input
                    type="radio"
                    name="collection-type"
                    checked={(typeParam || '') === opt.value}
                    onChange={() => {
                      const next = new URLSearchParams(searchParams);
                      if (opt.value) next.set('type', opt.value);
                      else next.delete('type');
                      setSearchParams(next);
                    }}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          {/* Categories Filter */}
          <div className="filter-group">
            <h3 className="filter-title">Categories</h3>
            <div className="filter-options-list">
              {ALL_CATEGORIES.map((cat) => (
                <label className="checkbox-label" key={cat}>
                  <input
                    type="checkbox"
                    className="category-filter"
                    checked={selectedCategories.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                  />
                  {cat}
                </label>
              ))}
            </div>
          </div>

          {/* Condition Filter (Hidden for Indie) */}
          {!isIndie && (
            <div className="filter-group">
              <h3 className="filter-title">Condition</h3>
              <div className="filter-options-list">
                {[
                  { label: 'All Thrifted', value: 'All Thrifted' },
                  { label: 'Like New', value: 'Like New' },
                  { label: 'Good (Mild Wear)', value: 'Good' },
                  { label: 'Acceptable', value: 'Acceptable' }
                ].map((opt) => (
                  <label className="radio-label" key={opt.value}>
                    <input
                      type="radio"
                      name="condition"
                      className="condition-filter"
                      checked={condition === opt.value}
                      onChange={() => setCondition(opt.value)}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Price Range Filter */}
          <div className="filter-group">
            <h3 className="filter-title">Price Range</h3>
            <div className="price-slider-container">
              <div className="price-slider-labels">
                <span>₹0</span>
                <span>₹1000+</span>
              </div>
              <input
                type="range"
                id="price-slider"
                className="price-slider-input"
                min="0"
                max="1000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
              <span className="price-slider-value" id="price-value">
                Up to ₹{maxPrice}
              </span>
            </div>
          </div>

          {/* Rating Filter */}
          <div className="filter-group">
            <h3 className="filter-title">Rating</h3>
            <div className="filter-options-list">
              {[
                { label: 'All Ratings', value: '' },
                { label: '4.5 & up', value: '4.5' },
                { label: '4.0 & up', value: '4.0' }
              ].map((opt) => (
                <label className="radio-label" key={opt.label}>
                  <input
                    type="radio"
                    name="rating-filter"
                    checked={minRating === opt.value}
                    onChange={() => setMinRating(opt.value)}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Book Grid & Controls */}
        <section>
          <div className="results-header-row">
            <span className="results-count" id="results-count">
              Showing {books.length} results for {typeLabel}
            </span>
            <div className="sort-select-wrapper">
              <span>Sort by:</span>
              <select
                className="sort-select"
                id="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="bestseller">Best Selling</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p style={{ padding: '40px 0', color: 'var(--color-text-muted)' }}>Loading books...</p>
          ) : paginatedBooks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-muted)' }}>
              <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: '0 auto 16px' }}>
                <circle cx="12" cy="12" r="10" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              <h3>No books found matching your filters</h3>
              <p style={{ marginTop: '8px' }}>Try clearing some options or checking a different category.</p>
            </div>
          ) : (
            <div
              className="book-grid"
              id="listing-grid"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}
            >
              {paginatedBooks.map((book) => (
                <BookCard key={book.id} book={book} showConditionBadge />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  type="button"
                  key={pageNum}
                  className={`page-num ${currentPage === pageNum ? 'active' : ''}`}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                className={`page-num ${currentPage >= totalPages ? 'disabled' : ''}`}
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
