import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const FALLBACK_THEMES = [
  { bg: 'linear-gradient(135deg,#3B0764,#1E1B4B)', text: '#F5F3FF' },
  { bg: 'linear-gradient(135deg,#1E293B,#0F172A)', text: '#F8FAFC' },
  { bg: 'linear-gradient(135deg,#065F46,#022C22)', text: '#ECFDF5' },
  { bg: 'linear-gradient(135deg,#7C2D12,#431407)', text: '#FFF7ED' },
  { bg: 'linear-gradient(135deg,#831843,#4C0519)', text: '#FDF2F8' },
  { bg: 'linear-gradient(135deg,#172554,#080E2C)', text: '#EFF6FF' }
];

export function FallbackCover({ title, author }) {
  const theme = FALLBACK_THEMES[Math.abs((title || '').length) % FALLBACK_THEMES.length];
  return (
    <div
      className="fallback-cover"
      style={{
        background: theme.bg,
        color: theme.text,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px 16px',
        textAlign: 'center',
        boxShadow: 'inset 4px 0 10px rgba(0,0,0,0.2),inset -4px 0 10px rgba(255,255,255,0.05)',
        borderLeft: '5px solid rgba(0,0,0,0.3)',
        position: 'relative'
      }}
    >
      <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px', opacity: 0.65, fontFamily: 'var(--font-sans)' }}>
        PageTurner
      </div>
      <div style={{ fontFamily: 'var(--font-serif)', fontSize: '14px', fontWeight: 700, lineHeight: 1.35, margin: 'auto 0' }}>
        {title}
      </div>
      <div style={{ fontSize: '11px', opacity: 0.8, fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px' }}>
        {author}
      </div>
    </div>
  );
}

export default function BookCard({ book, showConditionBadge = false }) {
  const navigate = useNavigate();
  const { favorites, toggleFavorite } = useStore();
  const [imgFailed, setImgFailed] = useState(false);

  const isThrifted = book.book_type === 'thrifted';
  const isFav = favorites.includes(book.id);
  const badgeText = isThrifted ? (showConditionBadge ? book.condition : 'Thrifted') : 'New';

  return (
    <div
      className="book-card"
      onClick={() => navigate(`/book/${book.id}`)}
    >
      <div className="book-cover-container">
        {imgFailed || !book.cover_image ? (
          <FallbackCover title={book.title} author={book.author} />
        ) : (
          <img
            src={book.cover_image}
            alt={book.title}
            onError={() => setImgFailed(true)}
          />
        )}
        <span className={`book-badge ${isThrifted ? 'thrifted' : 'new'}`}>
          {badgeText}
        </span>
        <button
          type="button"
          className={`book-card-action fav-btn ${isFav ? 'active' : ''}`}
          title="Add to Wishlist"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(book.id, book.title);
          }}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </div>
      <div className="book-info">
        <h4 className="book-title">{book.title}</h4>
        <span className="book-author">{book.author}</span>
        <div className="book-price-row">
          <span className="book-price">₹{book.price}</span>
          {book.original_price > book.price && (
            <span className="book-price-original">₹{book.original_price}</span>
          )}
        </div>
      </div>
    </div>
  );
}
