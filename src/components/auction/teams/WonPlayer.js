import React from 'react';

export default function WonPlayer({ rosteredPlayer }) {
  const positions = (rosteredPlayer.player.positions || []).map((pos) => pos.name).join(', ');
  return (
    <li className="roster-item">
      <div className="roster-player-main">
        <span className="roster-player-name">{rosteredPlayer.player.name}</span>
        {positions && <span className="muted small-text roster-positions">{positions}</span>}
      </div>
      <div className="roster-price">${rosteredPlayer.cost}</div>
    </li>
  );
}
