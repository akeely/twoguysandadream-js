import React from 'react';
import Roster from './Roster';

export default class Rosters extends React.Component {
  render() {
    const teams = this.props.teams.filter((team) => team.id === this.props.currentTeam);
    const rosters = teams.map((team) => <Roster key={'roster.' + team.id} team={team} />);

    return <div className="roster-stack">{rosters.length ? rosters : <div className="empty-panel">Select a team to view roster.</div>}</div>;
  }
}
