import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AuthModal from './components/AuthModal';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';
import Header from './components/Header';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import BookDetailPage from './pages/BookDetailPage';
import CatalogPage from './pages/CatalogPage';
import CheckoutPage from './pages/CheckoutPage';
import HomePage from './pages/HomePage';
import OrdersPage from './pages/OrdersPage';
import SuccessPage from './pages/SuccessPage';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <StoreProvider>
            <ScrollToTop />
            <Header />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/index.html" element={<Navigate to="/" replace />} />
              <Route path="/books" element={<CatalogPage />} />
              <Route path="/thrifted.html" element={<CatalogPage />} />
              <Route path="/book/:id" element={<BookDetailPage />} />
              <Route path="/book.html" element={<BookDetailPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/checkout.html" element={<CheckoutPage />} />
              <Route path="/success" element={<SuccessPage />} />
              <Route path="/success.html" element={<SuccessPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Footer />
            <AuthModal />
          </StoreProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
