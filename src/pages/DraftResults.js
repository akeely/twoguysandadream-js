import React from 'react';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';

import NavBar from '../components/NavBar';
import SimpleTable from '../components/SimpleTable';
import * as Actions from '../actions/DraftResults';
import * as TeamActions from '../actions/Team';

class DraftResults extends React.Component {
  loadPlayers() {
    this.props.actions.getPlayersWon(this.props.leagueId);
    this.props.actions.getTeam(this.props.leagueId);
  }

  componentDidMount() {
    this.loadPlayers();
  }

  render() {
    const playersWon = this.props.playersWon || [];

    const columns = [
      {
        key: 'playerName',
        label: 'Player',
        sortable: true,
        render: (row) => row.player?.name || '',
        sortValue: (row) => row.player?.name || '',
      },
      {
        key: 'realTeam',
        label: 'Team',
        sortable: true,
        render: (row) => row.player?.realTeam || '',
        sortValue: (row) => row.player?.realTeam || '',
      },
      {
        key: 'positions',
        label: 'Positions',
        sortable: true,
        render: (row) => (row.player?.positions || []).map((p) => p.name).join('/'),
        sortValue: (row) => (row.player?.positions || []).map((p) => p.name).join('/'),
      },
      {
        key: 'owner',
        label: 'Owner',
        sortable: true,
        render: (row) => row.team || '',
        sortValue: (row) => row.team || '',
      },
      {
        key: 'cost',
        label: 'Price',
        sortable: true,
        render: (row) => `$${Number(row.cost || 0).toFixed(2)}`,
        sortValue: (row) => Number(row.cost || 0),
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
                <SimpleTable
                  columns={columns}
                  rows={playersWon}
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
    ...state.root.draftResults,
    activeTeam: state.root.activeTeam.activeTeam,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    actions: bindActionCreators(Object.assign({}, Actions, TeamActions), dispatch),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(DraftResults);
