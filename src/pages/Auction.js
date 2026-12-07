import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

import AuctionBoard from '../components/auction/AuctionBoard';
import TeamSummary from '../components/auction/TeamSummary';
import CommissionerTools from '../components/auction/CommissionerTools';
import NavBar from '../components/NavBar';
import { mergeAuctionBoard } from '../utils/auctionBoard';
import { useAuctionBoard, useBidMutation, useDraftStatusMutation, useLeague, useMyTeam, useOwner } from '../hooks/useLeagueData';

export default function AuctionPage() {
  const { leagueId } = useParams();
  const { data: auctionPlayersRaw = [] } = useAuctionBoard(leagueId, { refetchInterval: 1000 });
  const { data: activeTeam = { id: -1, statistics: { adds: 0 } } } = useMyTeam(leagueId, { refetchInterval: 2000 });
  const { data: league = { draftStatus: 'open', paused: false } } = useLeague(leagueId, { refetchInterval: 2000 });
  useOwner();

  const bidMutation = useBidMutation(leagueId);
  const draftStatusMutation = useDraftStatusMutation(leagueId);
  const [boardState, setBoardState] = useState({ seen: false, players: [], removedIds: [] });

  useEffect(() => {
    setBoardState((prev) => {
      const merged = mergeAuctionBoard(prev.seen ? prev.players : [], auctionPlayersRaw || []);
      const filtered = merged.filter((p) => !prev.removedIds.includes(p.player.id));
      return { ...prev, seen: true, players: filtered };
    });
  }, [auctionPlayersRaw]);

  const auctionPlayers = useMemo(() => (boardState.players || []).filter((p) => !boardState.removedIds.includes(p.player.id)), [boardState]);

  return (
    <div className="app-shell">
      <NavBar leagueId={leagueId} numAdds={activeTeam?.statistics?.adds || 0} />
      <main className="container page-main">
        <div className="page-hero">
          <div>
            <p className="eyebrow">League {leagueId}</p>
            <h1 className="page-title">Live Auction</h1>
            <p className="page-subtitle">Track bids in real time, manage your roster, and keep the draft moving.</p>
          </div>
          <div className="hero-meta">
            <span className={`status-pill ${league?.paused ? 'is-paused' : 'is-live'}`}>
              {league?.paused ? 'Paused' : 'Live'}
            </span>
          </div>
        </div>

        <CommissionerTools
          isCommissioner={!!activeTeam?.commissioner}
          isPaused={!!league?.paused}
          updateDraftStatus={(status) => draftStatusMutation.mutate({ status })}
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
              activeTeam={activeTeam?.id}
              auctionPlayers={auctionPlayers}
              bidFunction={(_leagueId, playerId, amount) => bidMutation.mutate({ playerId, amount: Number(amount) })}
              leagueId={leagueId}
              isPaused={!!league?.paused}
              removeFunction={(playerId) => setBoardState((prev) => ({ ...prev, removedIds: [...new Set([...prev.removedIds, playerId])], players: prev.players.filter((p) => p.player.id !== playerId) }))}
            />
          </section>

          <section className="panel panel-teams">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">League Overview</h2>
                <p className="panel-subtitle">Budgets, roster spots, and team rosters.</p>
              </div>
            </div>
            <TeamSummary activeTeamId={activeTeam?.id} leagueId={leagueId} />
          </section>
        </div>
      </main>
    </div>
  );
}
