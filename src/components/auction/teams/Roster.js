import React from 'react';
import WonPlayer from './WonPlayer';

export default class Roster extends React.Component {
  render() {
    const playersWon = this.props.team.roster.map((entry) => (
      <WonPlayer key={'won.' + entry.player.id} rosterEntry={entry} />
    ));

    return (
      <div className="table-wrap roster-card">
        <div className="roster-card-header">
          <h3>{this.props.team.name}</h3>
          <span className="muted small-text">Roster</span>
        </div>
        <table className="data-table data-table-compact">
          <thead>
            <tr>
              <th>Player</th>
              <th style={{ width: 80 }}>Cost</th>
            </tr>
          </thead>
          <tbody>
            {playersWon.length === 0 ? (
              <tr><td colSpan="2" className="empty-cell">No players won yet.</td></tr>
            ) : playersWon}
          </tbody>
        </table>
      </div>
    );
  }
}
