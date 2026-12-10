import React from 'react';
import Roster from './Roster';

export default function Rosters({ teams = [], currentTeam }) {
  const team = teams.find((t) => t.id === currentTeam);

  return (
    <div className="panel-subsection roster-panel">
      <div className="panel-subsection-header roster-header">
        <div>
          <h3 className="panel-subsection-title">Roster</h3>
          <p className="muted small-text">{team ? `Players won by ${team.name}` : 'Select a team to view players.'}</p>
        </div>
        {team && <span className="chip">${Number(team.budget || 0).toFixed(2)} left</span>}
      </div>
      {team ? <Roster roster={team.roster} /> : <div className="empty-state small-empty">No team selected.</div>}
    </div>
  );
}
