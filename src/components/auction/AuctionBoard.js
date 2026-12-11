import PropTypes from 'prop-types';
import React, { Component } from 'react';

import AuctionPlayer from './board/AuctionPlayer';

export default class AuctionBoard extends Component {
  static propTypes = {
    activeTeam: PropTypes.number,
    auctionPlayers: PropTypes.array,
    bidFunction: PropTypes.func,
    hiddenPlayers: PropTypes.array,
    hideFunction: PropTypes.func,
    unhideFunction: PropTypes.func,
  };

  state = { hiddenOpen: false };

  renderRows(players, { hidden = false } = {}) {
    const { activeTeam, bidFunction, isPaused, removeFunction, hideFunction, unhideFunction } = this.props;
    return players.map((bid) => (
      <AuctionPlayer
        activeTeam={activeTeam}
        bid={bid}
        bidFunction={bidFunction}
        isPaused={isPaused}
        key={'bid.' + bid.player.id}
        leagueId={this.props.leagueId}
        removeFunction={removeFunction.bind(undefined, bid.player.id)}
        hideFunction={hidden ? undefined : hideFunction?.bind(undefined, bid.player.id)}
        unhideFunction={hidden ? unhideFunction?.bind(undefined, bid.player.id) : undefined}
        isHidden={hidden}
      />
    ));
  }

  render() {
    const { auctionPlayers = [], hiddenPlayers = [] } = this.props;
    const bids = this.renderRows(auctionPlayers);
    const hiddenBids = this.renderRows(hiddenPlayers, { hidden: true });
    const { hiddenOpen } = this.state;

    return (
      <div className="table-wrap">
        <table className="data-table data-table-compact">
          <thead>
            <tr>
              <th>Player</th>
              <th>Current Bid</th>
              <th className="text-center" style={{ width: 90 }}>Time</th>
              <th className="text-center" style={{ width: 260 }}>Bid</th>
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

        {hiddenPlayers.length > 0 && (
          <div className="hidden-bids-section">
            <button
              type="button"
              className="hidden-bids-toggle"
              onClick={() => this.setState((s) => ({ hiddenOpen: !s.hiddenOpen }))}
              aria-expanded={hiddenOpen}
              aria-controls="hidden-bids-panel"
            >
              <span className="hidden-bids-toggle-left">
                <span className={`hidden-bids-caret ${hiddenOpen ? 'open' : ''}`} aria-hidden="true">▸</span>
                <span>Hidden players</span>
              </span>
              <span className="hidden-bids-count">{hiddenPlayers.length}</span>
            </button>

            {hiddenOpen && (
              <div id="hidden-bids-panel" className="hidden-bids-panel">
                <p className="hidden-bids-note muted small-text">Hidden from your board only. You can unhide a player if you change your mind.</p>
                <div className="table-wrap">
                  <table className="data-table data-table-compact hidden-bids-table">
                    <thead>
                      <tr>
                        <th>Player</th>
                        <th>Current Bid</th>
                        <th className="text-center" style={{ width: 90 }}>Time</th>
                        <th className="text-center" style={{ width: 120 }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>{hiddenBids}</tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
}
