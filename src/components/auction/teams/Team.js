import React from 'react';

export default class Team extends React.Component {
  constructor(props) {
    super(props);
    this.updateTeam = this.updateTeam.bind(this);
  }

  updateTeam(e) {
    e.preventDefault();
    this.props.updateTeam(this.props.team.id);
  }

  render() {
    const isActive = this.props.team.id === this.props.currentTeam;
    return (
      <tr className={isActive ? 'row-info' : ''} id={'team.' + this.props.team.id}>
        <td>
          <button type="button" className="link-button team-link" onClick={this.updateTeam}>
            {this.props.team.name}
          </button>
        </td>
        <td>${this.props.team.statistics.availableBudget}</td>
        <td>${this.props.team.statistics.maxBid}</td>
        <td>
          <span>{this.props.team.statistics.openRosterSpots}/16</span>
          {this.props.team.statistics.adds > 0 && <span className="badge badge-muted">{this.props.team.statistics.adds}</span>}
        </td>
      </tr>
    );
  }
}
