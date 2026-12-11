import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

import AuctionBoard from '../components/auction/AuctionBoard';
import TeamSummary from '../components/auction/TeamSummary';
import NavBar from '../components/NavBar';
import { isAuctionBid, mergeAuctionBoard } from '../utils/auctionBoard';
import { useAuctionBoard, useBidMutation, useLeague, useMyTeam, useOwner } from '../hooks/useLeagueData';

export default function AuctionPage() {
  const { leagueId } = useParams();
  const { data: auctionPlayersRaw = [] } = useAuctionBoard(leagueId, { refetchInterval: 1000 });
  const { data: activeTeam = { id: -1, statistics: { adds: 0 } } } = useMyTeam(leagueId, { refetchInterval: 2000 });
  const { data: league = { name: '', draftStatus: 'open', paused: false } } = useLeague(leagueId, { refetchInterval: 2000 });
  useOwner();

  const bidMutation = useBidMutation(leagueId);
  const [boardState, setBoardState] = useState({ seen: false, players: [], removedIds: [] });

  useEffect(() => {
    setBoardState((prev) => {
      const merged = mergeAuctionBoard(prev.seen ? prev.players : [], auctionPlayersRaw || []);
      const filtered = merged.filter((p) => isAuctionBid(p) && !prev.removedIds.includes(p.player.id));
      return { ...prev, seen: true, players: filtered };
    });
  }, [auctionPlayersRaw]);

  const auctionPlayers = useMemo(
    () => (boardState.players || []).filter(
      (p) => isAuctionBid(p) && !boardState.removedIds.includes(p.player.id),
    ),
    [boardState],
  );

  return (
    <div className="app-shell">
      <NavBar leagueId={leagueId} numAdds={activeTeam?.statistics?.adds || 0} />
      <main className="container page-main">
        <div className="auction-topbar">
          <h1 className="auction-league-name">{league?.name || `League ${leagueId}`}</h1>
          <span className={`status-pill ${league?.paused ? 'is-paused' : 'is-live'}`}>
            {league?.paused ? 'Paused' : 'Live'}
          </span>
        </div>

        <div className="auction-layout">
          <section className="panel panel-auction">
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
            <TeamSummary activeTeamId={activeTeam?.id} leagueId={leagueId} />
          </section>
        </div>
      </main>
    </div>
  );
}
