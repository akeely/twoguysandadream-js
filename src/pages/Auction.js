import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

import AuctionBoard from '../components/auction/AuctionBoard';
import TeamSummary from '../components/auction/TeamSummary';
import NavBar from '../components/NavBar';
import { isAuctionBid, mergeAuctionBoard } from '../utils/auctionBoard';
import { useAuctionBoard, useBidMutation, useLeague, useMyTeam, useOwner } from '../hooks/useLeagueData';

const hiddenStorageKey = (leagueId) => `tgaad:auction:hidden:${leagueId}`;

function readHiddenIds(leagueId) {
  if (!leagueId || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(hiddenStorageKey(leagueId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? [...new Set(parsed)] : [];
  } catch {
    return [];
  }
}

function writeHiddenIds(leagueId, hiddenIds) {
  if (!leagueId || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(hiddenStorageKey(leagueId), JSON.stringify(hiddenIds));
  } catch {
    // Ignore storage failures (private mode/quota); UI state still works for this session.
  }
}

export default function AuctionPage() {
  const { leagueId } = useParams();
  const { data: auctionPlayersRaw = [] } = useAuctionBoard(leagueId, { refetchInterval: 1000 });
  const { data: activeTeam = { id: -1, statistics: { adds: 0 } } } = useMyTeam(leagueId, { refetchInterval: 2000 });
  const { data: league = { name: '', draftStatus: 'open', paused: false } } = useLeague(leagueId, { refetchInterval: 2000 });
  useOwner();

  const bidMutation = useBidMutation(leagueId);
  const [boardState, setBoardState] = useState({ seen: false, players: [], removedIds: [] });
  const [hiddenIds, setHiddenIds] = useState(() => readHiddenIds(leagueId));
  const [hiddenHydratedKey, setHiddenHydratedKey] = useState(leagueId || null);

  useEffect(() => {
    setHiddenIds(readHiddenIds(leagueId));
    setHiddenHydratedKey(leagueId || null);
  }, [leagueId]);

  useEffect(() => {
    if ((leagueId || null) !== hiddenHydratedKey) return;
    writeHiddenIds(leagueId, hiddenIds);
  }, [leagueId, hiddenIds, hiddenHydratedKey]);

  useEffect(() => {
    setBoardState((prev) => {
      const merged = mergeAuctionBoard(prev.seen ? prev.players : [], auctionPlayersRaw || []);
      const filtered = merged.filter((p) => isAuctionBid(p) && !prev.removedIds.includes(p.player.id));
      return { ...prev, seen: true, players: filtered };
    });
  }, [auctionPlayersRaw]);

  const { auctionPlayers, hiddenPlayers } = useMemo(() => {
    const players = (boardState.players || []).filter((p) => isAuctionBid(p) && !boardState.removedIds.includes(p.player.id));
    const hiddenSet = new Set(hiddenIds || []);
    return {
      auctionPlayers: players.filter((p) => !hiddenSet.has(p.player.id)),
      hiddenPlayers: players.filter((p) => hiddenSet.has(p.player.id)),
    };
  }, [boardState, hiddenIds]);

  const hidePlayer = (playerId) => {
    setHiddenIds((prev) => [...new Set([...(prev || []), playerId])]);
  };

  const unhidePlayer = (playerId) => {
    setHiddenIds((prev) => (prev || []).filter((id) => id !== playerId));
  };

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
              hiddenPlayers={hiddenPlayers}
              bidFunction={(_leagueId, playerId, amount) => bidMutation.mutate({ playerId, amount: Number(amount) })}
              leagueId={leagueId}
              isPaused={!!league?.paused}
              hideFunction={hidePlayer}
              unhideFunction={unhidePlayer}
              removeFunction={(playerId) => {
                setHiddenIds((prev) => (prev || []).filter((id) => id !== playerId));
                setBoardState((prev) => ({
                  ...prev,
                  removedIds: [...new Set([...prev.removedIds, playerId])],
                  players: prev.players.filter((p) => p.player.id !== playerId),
                }));
              }}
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
