import React from 'react';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { useParams } from 'react-router-dom';

import NavBar from '../components/NavBar';
import SimpleTable from '../components/SimpleTable';
import * as Actions from '../actions/AddPlayer';
import * as TeamActions from '../actions/Team';

class AddPlayer extends React.Component {
  loadPlayers() {
    this.props.actions.getAvailablePlayers(this.props.leagueId);
    this.props.actions.getTeam(this.props.leagueId);
  }

  componentDidMount() {
    this.loadPlayers();
  }

  componentWillUnmount() {
    this.props.actions.clearAlerts();
  }

  render() {
    const availablePlayers = this.props.availablePlayers.map((player) => ({
      formattedPositions: player.positions.map((p) => p.name).join('/'),
      ...player,
    }));

    const addFunc = this.props.actions.addPlayer.bind(this, this.props.leagueId);
    const hasNotifications = this.props.addedPlayers.length > 0 || this.props.failedAdds.length > 0;

    const added = this.props.addedPlayers.map((name) => (
      <div className="alert alert-success" key={`added-${name}`}>Added {name}</div>
    ));
    const failed = this.props.failedAdds.map((name) => (
      <div className="alert alert-danger" key={`failed-${name}`}>Adding {name} failed.</div>
    ));

    const columns = [
      { key: 'rank', label: 'Rank', sortable: true, sortValue: (row) => Number(row.rank) || 0, render: (row) => row.rank },
      { key: 'name', label: 'Name', filter: 'text', filterPlaceholder: 'Filter name', sortable: true, render: (row) => row.name },
      { key: 'realTeam', label: 'Team', filter: 'text', filterPlaceholder: 'Filter team', sortable: true, render: (row) => row.realTeam },
      { key: 'formattedPositions', label: 'Positions', filter: 'text', filterPlaceholder: 'Filter positions', sortable: true, render: (row) => row.formattedPositions },
      {
        key: 'add',
        label: 'Action',
        align: 'center',
        width: 90,
        render: (row) => (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => addFunc(row.id, row.name)}
            title={`Add ${row.name}`}
            aria-label={`Add ${row.name}`}
          >
            + Add
          </button>
        ),
      },
    ];

    return (
      <div className="app-shell">
        <NavBar leagueId={this.props.leagueId} numAdds={this.props.activeTeam.statistics.adds} />
        <main className="container page-main">
          <div className="page-hero">
            <div>
              <p className="eyebrow">League {this.props.leagueId}</p>
              <h1 className="page-title">Add Players</h1>
              <p className="page-subtitle">Search the available player pool and add players to the auction.</p>
            </div>
          </div>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Available Players</h2>
                <p className="panel-subtitle">Filter by name, team, or position.</p>
              </div>
            </div>
            <div className="panel-body">
              {hasNotifications && (
                <div className="alerts-stack">
                  {added}
                  {failed}
                </div>
              )}
              <SimpleTable
                columns={columns}
                rows={availablePlayers}
                rowKey="id"
                noDataText="Loading..."
                defaultPageSize={10}
                pageSizeOptions={[10, 25, 50, 100]}
              />
            </div>
          </section>
        </main>
      </div>
    );
  }
}

function mapStateToProps(state, ownProps) {
  return {
    leagueId: ownProps.leagueId,
    ...state.root.availablePlayers,
    activeTeam: state.root.activeTeam.activeTeam,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    actions: bindActionCreators(Object.assign({}, Actions, TeamActions), dispatch),
  };
}

const ConnectedAddPlayer = connect(mapStateToProps, mapDispatchToProps)(AddPlayer);

export default function AddPlayerPage() {
  const { leagueId } = useParams();
  return <ConnectedAddPlayer leagueId={leagueId} />;
}
