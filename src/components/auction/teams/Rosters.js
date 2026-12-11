import React from 'react';
import Roster from './Roster';

export default function Rosters({ teams = [], currentTeam }) {
  const team = teams.find((t) => t.id === currentTeam);

  return (
    <div className="panel-subsection roster-panel">
      <div className="roster-header">
        <div className="roster-title-row">
          <h3 className="panel-subsection-title">{team ? team.name : 'Roster'}</h3>
          {team && <span className="muted small-text">{team.roster?.length || 0} players</span>}
        </div>
      </div>
      {team ? <Roster roster={team.roster} /> : <div className="empty-state small-empty">Select a team to view roster.</div>}
    </div>
  );
}
