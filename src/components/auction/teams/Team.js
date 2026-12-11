import React from 'react';

export default function Team({ team, currentTeam, updateTeam }) {
  const budget = Number(team.statistics?.availableBudget ?? 0);
  const maxBid = Number(team.statistics?.maxBid ?? 0);
  const spots = Math.max(0, Number(team.statistics?.openRosterSpots ?? 0));
  const adds = Number(team.statistics?.adds ?? 0);
  const selected = currentTeam === team.id;

  return (
    <tr className={selected ? 'row-selected team-row' : 'team-row'} onClick={() => updateTeam(team.id)} style={{ cursor: 'pointer' }}>
      <td>
        <div className="team-name-cell">
          <span className="team-name">{team.name}</span>
        </div>
      </td>
      <td className="text-right">${budget.toFixed(2)}</td>
      <td className="text-right">${maxBid.toFixed(2)}</td>
      <td className="text-right">{spots}</td>
      <td className="text-right">{adds}</td>
    </tr>
  );
}
