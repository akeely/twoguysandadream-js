import React from 'react';
import Team from './Team';

export default class Teams extends React.Component {
  render() {
    const teams = this.props.teams.map((team) => (
      <Team
        currentTeam={this.props.currentTeam}
        key={'team.' + team.id}
        team={team}
        updateTeam={this.props.updateTeam}
      />
    ));

    return (
      <div className="table-wrap">
        <table className="data-table data-table-compact">
          <thead>
            <tr>
              <th>Team</th>
              <th>Budget</th>
              <th>Max</th>
              <th>Roster</th>
            </tr>
          </thead>
          <tbody>
            {teams.length === 0 ? (
              <tr><td colSpan="4" className="empty-cell">Loading teams...</td></tr>
            ) : teams}
          </tbody>
        </table>
      </div>
    );
  }
}
