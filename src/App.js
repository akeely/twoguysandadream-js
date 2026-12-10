import React from 'react';
import './App.css';

export default function App() {
  return (
    <div className="app-shell">
      <main className="container page-main">
        <section className="panel hero-panel">
          <p className="eyebrow">Two Guys and a Dream</p>
          <h1 className="page-title">A calmer draft room for auction night.</h1>
          <p className="page-subtitle">
            Manage live bids, nominate players, and review results in a cleaner interface built for quick decisions.
          </p>
          <div className="hero-hint">
            Jump into a league at <code>/league/1/auction</code>
          </div>
        </section>
      </main>
    </div>
  );
}
