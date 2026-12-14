import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

import { useKeeperTeam, useLeague, useMyLeagues, useMyTeam, useOwner } from '../hooks/useLeagueData';

export default function NavBar({ leagueId, numAdds = 0 }) {
  const { data: owner } = useOwner();
  const { data: activeTeam } = useMyTeam(leagueId, { enabled: !!leagueId });
  const { data: myLeagues = [] } = useMyLeagues({ enabled: !!owner });
  const { data: currentLeague } = useLeague(leagueId, { enabled: !!leagueId });
  const { data: keeperTeam } = useKeeperTeam(leagueId, { enabled: !!leagueId && !!activeTeam });
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const isAdmin = !!owner?.admin;
  const isCommissioner = !!activeTeam?.commissioner;

  const recentLeagues = useMemo(() => (Array.isArray(myLeagues) ? myLeagues.slice(0, 5) : []), [myLeagues]);
  const currentLeagueId = leagueId != null ? String(leagueId) : null;
  const currentLeagueName = useMemo(() => {
    if (!currentLeagueId) return null;
    const fromList = (Array.isArray(myLeagues) ? myLeagues : []).find((l) => String(l.id) === currentLeagueId);
    return fromList?.name || currentLeague?.name || `League ${currentLeagueId}`;
  }, [currentLeagueId, myLeagues, currentLeague]);
  const pickerLabel = currentLeagueName || 'My leagues';

  useEffect(() => {
    if (!open) return undefined;
    const onDocMouseDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false);
    };
    const onDocKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocMouseDown);
    document.addEventListener('keydown', onDocKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown);
      document.removeEventListener('keydown', onDocKeyDown);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [leagueId]);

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
              {keeperTeam?.available && (
                <NavLink to={`/league/${leagueId}/keepers`} className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>
                  Keepers
                </NavLink>
              )}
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
          {!!owner && (
            <div className="league-picker" ref={menuRef}>
              <button
                type="button"
                className="chip chip-muted league-picker-trigger"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label="Switch league"
                onClick={() => setOpen((v) => !v)}
                title={pickerLabel}
              >
                <span className="league-picker-label">{pickerLabel}</span>
                <span className="league-picker-caret" aria-hidden="true">▾</span>
              </button>
              {open && (
                <div className="league-picker-menu" role="menu" aria-label="Your leagues">
                  <p className="league-picker-heading">Switch league</p>
                  {recentLeagues.length > 0 ? (
                    <div className="league-picker-list">
                      {recentLeagues.map((league) => {
                        const isCurrent = currentLeagueId != null && String(league.id) === currentLeagueId;
                        return (
                          <Link
                            key={league.id}
                            role="menuitem"
                            className={`league-picker-item ${isCurrent ? 'current' : ''}`}
                            to={`/league/${league.id}/results`}
                            onClick={() => setOpen(false)}
                          >
                            <span className="league-picker-item-name">{league.name || `League ${league.id}`}</span>
                            {isCurrent && <span className="league-picker-current">Current</span>}
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="league-picker-empty">No leagues found.</div>
                  )}
                  <div className="league-picker-footer">
                    <Link className="league-picker-all" to="/leagues" role="menuitem" onClick={() => setOpen(false)}>
                      View all my leagues
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
          <a className="ghost-link" href="/logout" title="Logout">
            <span aria-hidden="true">↗</span>
            <span className="hide-sm">Logout</span>
          </a>
        </div>
      </div>
    </header>
  );
}
