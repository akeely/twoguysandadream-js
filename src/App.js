import React from 'react';
import { Link } from 'react-router-dom';

import NavBar from './components/NavBar';
import { useMyLeagues, useOwner } from './hooks/useLeagueData';
import './App.css';

export default function App() {
  const { data: owner, isLoading: ownerLoading } = useOwner();
  const { data: leagues = [], isLoading } = useMyLeagues({ enabled: !!owner });

  return (
    <div className="app-shell">
      <NavBar />
      <main className="container page-main">
        <section className="panel hero-panel">
          <p className="eyebrow">Two Guys and a Dream</p>
          <h1 className="page-title">A calmer draft room for auction night.</h1>
          <p className="page-subtitle">
            Manage live bids, nominate players, and review results in a cleaner interface built for quick decisions.
          </p>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Your leagues</h2>
              <p className="panel-subtitle">Pick a league to jump into draft results.</p>
            </div>
          </div>
          <div className="panel-body">
            {ownerLoading || isLoading ? (
              <div className="empty-state">Loading your leagues...</div>
            ) : !owner ? (
              <div className="empty-state">
                You are not signed in. <a href="/logout">Sign in</a> to see your leagues.
              </div>
            ) : Array.isArray(leagues) && leagues.length > 0 ? (
              <div className="league-list">
                {leagues.slice(0, 5).map((league) => (
                  <Link key={league.id} className="league-list-item" to={`/league/${league.id}/results`}>
                    <span className="league-list-name">{league.name || `League ${league.id}`}</span>
                    <span className="league-list-meta">League {league.id}</span>
                  </Link>
                ))}
                <div className="league-list-footer">
                  <Link className="btn btn-secondary btn-sm" to="/leagues">View all my leagues</Link>
                </div>
              </div>
            ) : (
              <div className="empty-state">You are not part of any leagues yet.</div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
