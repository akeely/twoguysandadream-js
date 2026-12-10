import React from 'react';
import { Link } from 'react-router-dom';

import NavBar from '../components/NavBar';
import { useMyLeagues, useOwner } from '../hooks/useLeagueData';

export default function MyLeaguesPage() {
  const { data: owner, isLoading: ownerLoading } = useOwner();
  const { data: leagues = [], isLoading } = useMyLeagues({ enabled: !!owner });

  return (
    <div className="app-shell">
      <NavBar />
      <main className="container page-main">
        <div className="page-hero">
          <div>
            <p className="eyebrow">Your account</p>
            <h1 className="page-title">My Leagues</h1>
            <p className="page-subtitle">Choose a league to view its draft results.</p>
          </div>
        </div>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">All leagues</h2>
              <p className="panel-subtitle">Leagues you belong to, newest first.</p>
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
                {leagues.map((league) => (
                  <Link key={league.id} className="league-list-item" to={`/league/${league.id}/results`}>
                    <span className="league-list-name">{league.name || `League ${league.id}`}</span>
                    <span className="league-list-meta">League {league.id}</span>
                  </Link>
                ))}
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
