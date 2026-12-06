import React from 'react';

export default class WonPlayer extends React.Component {
  render() {
    const player = this.props.rosterEntry.player;
    const cost = this.props.rosterEntry.cost;
    const positions = player.positions.map((pos) => pos.name).join(', ');

    return (
      <tr>
        <td>
          <div className="player-name">{player.name}</div>
          <div className="muted small-text">{positions}</div>
        </td>
        <td>${cost}</td>
      </tr>
    );
  }
}
