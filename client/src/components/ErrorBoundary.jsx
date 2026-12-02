import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred while rendering PageTurner.'
    };
  }

  componentDidCatch(error, info) {
    console.error('[PageTurner UI Error]', error, info);
  }

  handleResetAndReload = () => {
    try {
      localStorage.removeItem('pageturner_cart');
      localStorage.removeItem('pageturner_favorites');
    } catch {
      // Ignore storage errors
    }
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="container" style={{ padding: '80px 24px' }}>
          <div className="success-card" style={{ margin: '0 auto' }}>
            <h1 className="wavy-accent red">Something went wrong</h1>
            <p>
              PageTurner ran into an unexpected display error instead of loading the page cleanly.
            </p>
            <div className="form-error-msg" style={{ width: '100%' }}>
              {this.state.errorMessage}
            </div>
            <div className="success-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => window.location.reload()}
              >
                Reload Page
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={this.handleResetAndReload}
              >
                Reset Local Cache &amp; Go Home
              </button>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
