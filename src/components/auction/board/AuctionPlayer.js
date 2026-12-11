import React from 'react';

import BidColumn from './BidColumn';
import { BidState as State } from '../../../utils/auctionBoard';

function formatDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function toTimeString(time, state, isPaused) {
  if (isPaused) return 'PAUSED';
  if (state === State.EXPIRED) return 'EXPIRED';
  return formatDuration(time);
}

export default function AuctionPlayer({
  bid,
  activeTeam,
  isPaused,
  bidFunction,
  leagueId,
  removeFunction,
  hideFunction,
  unhideFunction,
  isHidden = false,
}) {
  const secondsRemaining = bid.secondsRemaining;
  const state = bid.state;
  const timeString = toTimeString(secondsRemaining, state, isPaused);
  const teamId = bid.teamId;

  let rowClass = '';
  if (isHidden) rowClass = 'row-hidden';
  else if (state === State.EXPIRED) rowClass = 'row-danger';
  else if (state === State.NEW || state === State.UPDATED) rowClass = 'row-warning';
  else if (teamId === activeTeam) rowClass = 'row-success';

  return (
    <tr className={rowClass} id={'bid.' + bid.player.id}>
      <td>
        <div className="player-cell">
          <span className="player-name">{bid.player.name}</span>
          <span className="muted small-text player-positions">{(bid.player.positions || []).map((pos) => pos.name).join(', ')}</span>
        </div>
      </td>
      <td>
        <div className="bid-amount-line">
          <strong>${bid.amount}</strong>
          <span className="muted small-text">by {bid.team}</span>
        </div>
      </td>
      <td className={secondsRemaining < 21 && !isPaused && !isHidden ? 'text-center time-urgent' : 'text-center'}>
        <span className="time-pill">{timeString}</span>
      </td>
      <td>
        <BidColumn
          bid={bid}
          bidFunction={bidFunction}
          leagueId={leagueId}
          removeFunction={removeFunction}
          hideFunction={hideFunction}
          unhideFunction={unhideFunction}
          isHidden={isHidden}
        />
      </td>
    </tr>
  );
}
