import React from 'react';
import { NavLink } from 'react-router-dom';

import { useMyTeam, useOwner } from '../hooks/useLeagueData';

export default function NavBar({ leagueId, numAdds = 0 }) {
  const { data: owner } = useOwner();
  const { data: activeTeam } = useMyTeam(leagueId, { enabled: !!leagueId });
  const isAdmin = !!owner?.admin;
  const isCommissioner = !!activeTeam?.commissioner;

  return (
    <header className="app-header">
      <div className="app-header-inner container">
        <div className="brand-wrap">
          <div className="brand" aria-label="Two Guys and a Dream">
            <span className="brand-mark">TG</span>
            <span className="brand-text">
              <span className="brand-title">Two Guys and a Dream</span>
              <span className="brand-subtitle">Fantasy auction draft room</span>
            </span>
          </div>
        </div>

        <nav className="main-nav" aria-label="Primary">
          {leagueId && (
            <>
              <NavLink to={`/league/${leagueId}/auction`} className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>
                Auction
              </NavLink>
              <NavLink to={`/league/${leagueId}/availableplayers`} className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>
                <span>Add Player</span>
                {numAdds > 0 && <span className="badge">{numAdds}</span>}
              </NavLink>
              <NavLink to={`/league/${leagueId}/results`} className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>
                Draft Results
              </NavLink>
              {isCommissioner && (
                <NavLink to={`/league/${leagueId}/commissioner`} className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>
                  Commissioner Tools
                </NavLink>
              )}
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>
              Admin Tools
            </NavLink>
          )}
        </nav>

        <div className="header-actions">
          {leagueId && <span className="chip chip-muted hide-sm">League {leagueId}</span>}
          <a className="ghost-link" href="/logout" title="Logout">
            <span aria-hidden="true">↗</span>
            <span className="hide-sm">Logout</span>
          </a>
        </div>
      </div>
    </header>
  );
}
