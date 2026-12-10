import React from 'react';

export default function Team({ team, currentTeam, updateTeam }) {
  const remainingRosterSpots = Number(team.statistics?.rosterSize || 0) - Number(team.statistics?.adds || 0);
  const selected = currentTeam === team.id;

  return (
    <tr className={selected ? 'row-selected team-row' : 'team-row'} onClick={() => updateTeam(team.id)} style={{ cursor: 'pointer' }}>
      <td>
        <div className="team-name-cell">
          <span className="team-name">{team.name}</span>
          {selected && <span className="chip chip-muted">Viewing</span>}
        </div>
      </td>
      <td className="text-right">${Number(team.budget || 0).toFixed(2)}</td>
      <td className="text-right">{remainingRosterSpots}</td>
      <td className="text-right">${Number(team.statistics?.maxBid || 0).toFixed(2)}</td>
    </tr>
  );
}
