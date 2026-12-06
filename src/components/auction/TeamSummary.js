import React from 'react';
import axios from 'axios';
import { API_SERVER } from '../../config';

import Rosters from './teams/Rosters';
import Teams from './teams/Teams';

let intervalId = null;

export default class TeamSummary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { teams: [], currentTeam: this.props.activeTeam, leagueId: this.props.leagueId };
    this.loadTeams = this.loadTeams.bind(this);
    this.updateCurrentTeam = this.updateCurrentTeam.bind(this);
  }

  componentDidMount() {
    this.loadTeams();
    intervalId = setInterval(this.loadTeams, this.props.pollInterval);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.activeTeam !== this.props.activeTeam && this.props.activeTeam && !this.state.currentTeam) {
      this.setState({ currentTeam: this.props.activeTeam });
    }
  }

  componentWillUnmount() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  compareTeams(a, b) {
    return a.name.localeCompare(b.name);
  }

  loadTeams() {
    const leagueId = this.state.leagueId;
    axios.get(`${API_SERVER}:8080/api/league/${leagueId}/team/`).then((response) =>
      this.setState((prev) => ({
        teams: response.data.sort(this.compareTeams),
        currentTeam: prev.currentTeam || this.props.activeTeam || response.data[0]?.id || null,
      }))
    );
  }

  updateCurrentTeam(newTeam) {
    this.setState({ currentTeam: newTeam });
  }

  render() {
    return (
      <div className="team-summary-grid">
        <div>
          <Teams currentTeam={this.state.currentTeam} teams={this.state.teams} updateTeam={this.updateCurrentTeam} />
        </div>
        <div>
          <Rosters currentTeam={this.state.currentTeam} teams={this.state.teams} />
        </div>
      </div>
    );
  }
}
