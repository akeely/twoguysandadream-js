import React from 'react';
import { NavLink } from 'react-router-dom';

export default function NavBar({ leagueId, numAdds = 0 }) {
  return (
    <header className="app-header">
      <div className="app-header-inner container">
        <div className="brand-wrap">
          <a className="brand" href="#top" onClick={(e) => e.preventDefault()}>
            <span className="brand-mark">TG</span>
            <span className="brand-text">
              <span className="brand-title">Two Guys and a Dream</span>
              <span className="brand-subtitle">Fantasy Auction</span>
            </span>
          </a>
        </div>

        <nav className="main-nav" aria-label="Primary">
          <NavLink
            to={`/league/${leagueId}/auction`}
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            Auction
          </NavLink>
          <NavLink
            to={`/league/${leagueId}/availableplayers`}
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <span>Add Player</span>
            {numAdds > 0 && <span className="badge">{numAdds}</span>}
          </NavLink>
          <NavLink
            to={`/league/${leagueId}/results`}
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            Draft Results
          </NavLink>
        </nav>

        <div className="header-actions">
          <a className="ghost-link" href="/logout" title="Logout">
            <span aria-hidden="true">⚙</span>
            <span className="hide-sm">Logout</span>
          </a>
        </div>
      </div>
    </header>
  );
}
