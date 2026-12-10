import React from 'react';
import WonPlayer from './WonPlayer';

export default function Roster({ roster = [] }) {
  if (!roster.length) return <div className="empty-state small-empty">No players won yet.</div>;
  return (
    <ul className="roster-list">
      {roster.map((rp) => <WonPlayer key={rp.player.id} rosteredPlayer={rp} />)}
    </ul>
  );
}
