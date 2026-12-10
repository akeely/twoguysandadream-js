import React from 'react';
import './App.css';

export default function App() {
  return (
    <div className="app-shell">
      <main className="container page-main">
        <section className="panel hero-panel">
          <p className="eyebrow">Two Guys and a Dream</p>
          <h1 className="page-title">Fantasy auction draft room</h1>
          <p className="page-subtitle">
            Open a league auction page to manage bids, add players, and review draft results.
          </p>
          <div className="hero-hint">
            Example: <code>/league/1/auction</code>
          </div>
        </section>
      </main>
    </div>
  );
}
