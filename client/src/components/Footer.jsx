import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer>
      <div className="container footer-grid">
        <div className="footer-col">
          <Link to="/" className="footer-logo">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            PageTurner
          </Link>
          <p>
            Curated books for curious readers. From indie debuts to pre-loved classics, we help stories find their next home.
          </p>
          <div className="social-links">
            <a href="#instagram" className="social-icon" aria-label="Instagram" onClick={(e) => e.preventDefault()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            <a href="#linkedin" className="social-icon" aria-label="LinkedIn" onClick={(e) => e.preventDefault()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h3>Contact Us</h3>
          <ul className="contact-info-list">
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <span>hello@pageturnerbooks.com</span>
            </li>
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>+91 98765 43210</span>
            </li>
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>14 Reading Lane, Bangalore, India</span>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Quick Links</h3>
          <ul className="footer-links">
            <li><Link to="/books?type=indie">Indie Books</Link></li>
            <li><Link to="/books?type=thrifted">Thrifted Treasures</Link></li>
            <li><Link to="/orders">Order History</Link></li>
            <li><Link to="/checkout">Checkout &amp; Cart</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Let&apos;s Connect</h3>
          <p>We&apos;d love to hear from you!</p>
          <Link to="/checkout" className="btn btn-outline-dark btn-arrow" style={{ alignSelf: 'flex-start' }}>
            Contact Us
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
          <svg className="footer-deco-img" viewBox="0 0 64 64" fill="currentColor" style={{ color: 'var(--color-primary)' }}>
            <path d="M8,48 L56,48 L56,54 L8,54 Z M12,38 L52,38 L52,44 L12,44 Z M16,28 L48,28 L48,34 L16,34 Z M20,18 L44,18 L44,24 L20,24 Z" />
          </svg>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2024 PageTurner. All rights reserved. Made with ❤️ and coffee.</p>
      </div>
    </footer>
  );
}
