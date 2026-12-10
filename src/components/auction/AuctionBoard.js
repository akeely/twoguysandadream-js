import PropTypes from 'prop-types';
import React, { Component } from 'react';

import AuctionPlayer from './board/AuctionPlayer';

export default class AuctionBoard extends Component {
  static propTypes = {
    activeTeam: PropTypes.number,
    auctionPlayers: PropTypes.array,
    bidFunction: PropTypes.func,
  };

  render() {
    const { activeTeam, auctionPlayers, bidFunction, isPaused, removeFunction } = this.props;
    const bids = auctionPlayers.map((bid) => (
      <AuctionPlayer
        activeTeam={activeTeam}
        bid={bid}
        bidFunction={bidFunction}
        isPaused={isPaused}
        key={'bid.' + bid.player.id}
        leagueId={this.props.leagueId}
        removeFunction={removeFunction.bind(undefined, bid.player.id)}
      />
    ));

    return (
      <div className="table-wrap">
        <table className="data-table data-table-compact">
          <thead>
            <tr>
              <th>Player</th>
              <th>Current Bid</th>
              <th className="text-center" style={{ width: 90 }}>Time</th>
              <th className="text-center" style={{ width: 170 }}>Bid</th>
            </tr>
          </thead>
          <tbody>
            {bids.length === 0 ? (
              <tr>
                <td colSpan="4" className="empty-cell">No active bids right now.</td>
              </tr>
            ) : bids}
          </tbody>
        </table>
      </div>
    );
  }
}
