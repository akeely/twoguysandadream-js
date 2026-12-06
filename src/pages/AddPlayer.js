import React from 'react';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';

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
        label: '',
        align: 'center',
        width: 60,
        render: (row) => (
          <i
            className="fa fa-plus-circle fa-lg"
            onClick={() => addFunc(row.id, row.name)}
            style={{ cursor: 'pointer', color: '#337ab7', textAlign: 'center' }}
            title={`Add ${row.name}`}
            role="button"
            aria-label={`Add ${row.name}`}
          />
        ),
      },
    ];

    return (
      <div>
        <NavBar
          leagueId={this.props.leagueId}
          numAdds={this.props.activeTeam.statistics.adds}
        />
        <div className="container pageBlock">
          <div className="row">
            <div className="col-xs-12">
              <div className="panel-body">
                {hasNotifications && (
                  <div>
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
            </div>
          </div>
        </div>
      </div>
    );
  }
}

function mapStateToProps(state, ownProps) {
  return {
    leagueId: ownProps.match.params.leagueId,
    ...state.root.availablePlayers,
    activeTeam: state.root.activeTeam.activeTeam,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    actions: bindActionCreators(Object.assign({}, Actions, TeamActions), dispatch),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(AddPlayer);
