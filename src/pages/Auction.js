import React from 'react';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { useParams } from 'react-router-dom';

import AuctionBoard from '../components/auction/AuctionBoard';
import TeamSummary from '../components/auction/TeamSummary';
import CommissionerTools from '../components/auction/CommissionerTools';
import NavBar from '../components/NavBar';
import * as Actions from '../actions/Auction';
import * as TeamActions from '../actions/Team';
import * as LeagueActions from '../actions/League';

let intervalId = null;

class Auction extends React.Component {
  loadBoard() {
    this.props.actions.getAuctionBoard(this.props.leagueId);
    this.props.actions.getTeam(this.props.leagueId);
    this.props.actions.getLeague(this.props.leagueId);
    this.props.actions.getOwner();
  }

  componentDidMount() {
    this.loadBoard();
    intervalId = setInterval(this.loadBoard.bind(this), 1000);
  }

  componentWillUnmount() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  render() {
    const updateDraftStatus = this.props.actions.updateDraftStatus.bind(null, this.props.leagueId);

    return (
      <div className="app-shell">
        <NavBar leagueId={this.props.leagueId} numAdds={this.props.activeTeam.statistics.adds} />
        <main className="container page-main">
          <div className="page-hero">
            <div>
              <p className="eyebrow">League {this.props.leagueId}</p>
              <h1 className="page-title">Live Auction</h1>
              <p className="page-subtitle">Track bids in real time, manage your roster, and keep the draft moving.</p>
            </div>
            <div className="hero-meta">
              <span className={`status-pill ${this.props.league.paused ? 'is-paused' : 'is-live'}`}>
                {this.props.league.paused ? 'Paused' : 'Live'}
              </span>
            </div>
          </div>

          <CommissionerTools
            isCommissioner={this.props.activeTeam.commissioner}
            isPaused={this.props.league.paused}
            updateDraftStatus={updateDraftStatus}
          />

          <div className="auction-layout">
            <section className="panel panel-auction">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Auction Board</h2>
                  <p className="panel-subtitle">Current nominations and active bids.</p>
                </div>
              </div>
              <AuctionBoard
                activeTeam={this.props.activeTeam.id}
                auctionPlayers={this.props.auctionPlayers}
                bidFunction={this.props.actions.putBid}
                leagueId={this.props.leagueId}
                isPaused={this.props.league.paused}
                removeFunction={this.props.actions.removeBid}
              />
            </section>

            <section className="panel panel-teams">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">League Overview</h2>
                  <p className="panel-subtitle">Budgets, roster spots, and team rosters.</p>
                </div>
              </div>
              <TeamSummary
                activeTeam={this.props.activeTeam.id}
                leagueId={this.props.leagueId}
                pollInterval="2000"
              />
            </section>
          </div>
        </main>
      </div>
    );
  }
}

function mapStateToProps(state, ownProps) {
  return {
    leagueId: ownProps.leagueId,
    ...state.root.auctionPlayers,
    activeTeam: state.root.activeTeam.activeTeam,
    league: state.root.league.league,
    owner: state.root.activeTeam.owner,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    actions: bindActionCreators(Object.assign({}, Actions, TeamActions, LeagueActions), dispatch),
  };
}

const ConnectedAuction = connect(mapStateToProps, mapDispatchToProps)(Auction);

export default function AuctionPage() {
  const { leagueId } = useParams();
  return <ConnectedAuction leagueId={leagueId} />;
}
