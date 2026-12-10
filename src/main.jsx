import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './style.css';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <main className="not-found-page"><div className="not-found-card"><div className="not-found-mark">!</div><div className="not-found-code">Oops</div><h1>This page hit a problem</h1><p>Try reloading the page. Your saved records remain in this browser.</p><div className="not-found-actions"><button className="primary" onClick={() => window.location.assign('/')}>Reload dashboard</button></div><div className="not-found-brand">Campus<span>Flow</span> <i>·</i> Student Management System</div></div></main>;
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(<React.StrictMode><AppErrorBoundary><App /></AppErrorBoundary></React.StrictMode>);
