import React from 'react';

export default function WonPlayer({ rosteredPlayer }) {
  const positions = (rosteredPlayer.player.positions || []).map((pos) => pos.name).join(', ');
  return (
    <li className="roster-item">
      <div>
        <div className="roster-player-name">{rosteredPlayer.player.name}</div>
        <div className="muted small-text">{positions}</div>
      </div>
      <div className="roster-price">${rosteredPlayer.cost}</div>
    </li>
  );
}
