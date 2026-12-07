import React from 'react';

import BidColumn from './BidColumn';
import { BidState as State } from '../../../utils/auctionBoard';

function formatDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default class AuctionPlayer extends React.Component {
  toTimeString(time, state, isPaused) {
    if (isPaused) return 'PAUSED';
    if (state === State.EXPIRED) return 'EXPIRED';
    return formatDuration(time);
  }

  render() {
    const secondsRemaining = this.props.bid.secondsRemaining;
    const state = this.props.bid.state;
    const timeString = this.toTimeString(secondsRemaining, state, this.props.isPaused);
    const activeTeam = this.props.activeTeam;
    const teamId = this.props.bid.teamId;

    let rowClass = '';
    if (state === State.EXPIRED) rowClass = 'row-danger';
    else if (state === State.NEW || state === State.UPDATED) rowClass = 'row-warning';
    else if (teamId === activeTeam) rowClass = 'row-success';

    return (
      <tr className={rowClass} id={'bid.' + this.props.bid.player.id}>
        <td>
          <div className="player-name">{this.props.bid.player.name}</div>
          <div className="muted small-text">
            {this.props.bid.player.positions.map((pos) => pos.name).join(', ')}
          </div>
        </td>
        <td>
          <div className="bid-amount-line">
            <strong>${this.props.bid.amount}</strong>
            <span className="muted small-text"> by {this.props.bid.team}</span>
          </div>
        </td>
        <td className={secondsRemaining < 21 && !this.props.isPaused ? 'text-center time-urgent' : 'text-center'}>
          <span className="time-pill">{timeString}</span>
        </td>
        <td>
          <BidColumn
            bid={this.props.bid}
            bidFunction={this.props.bidFunction}
            leagueId={this.props.leagueId}
            removeFunction={this.props.removeFunction}
          />
        </td>
      </tr>
    );
  }
}
