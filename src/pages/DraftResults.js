import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';

import NavBar from '../components/NavBar';
import SimpleTable from '../components/SimpleTable';
import { useDraftResults, useMyTeam } from '../hooks/useLeagueData';

function flattenPlayersWon(leagueData) {
  if (!leagueData?.teams) return [];
  return leagueData.teams.flatMap((team) => (team.roster || []).map((p) => ({ cost: p.cost, id: p.player.id, player: p.player, team: team.name })));
}

export default function DraftResultsPage() {
  const { leagueId } = useParams();
  const { data: leagueData, isLoading } = useDraftResults(leagueId);
  const { data: activeTeam = { id: -1, statistics: { adds: 0 } } } = useMyTeam(leagueId);
  const playersWon = useMemo(() => flattenPlayersWon(leagueData), [leagueData]);

  const columns = [
    { key: 'playerName', label: 'Player', sortable: true, render: (row) => row.player?.name || '', sortValue: (row) => row.player?.name || '' },
    { key: 'realTeam', label: 'Team', sortable: true, render: (row) => row.player?.realTeam || '', sortValue: (row) => row.player?.realTeam || '' },
    { key: 'positions', label: 'Positions', sortable: true, render: (row) => (row.player?.positions || []).map((p) => p.name).join('/'), sortValue: (row) => (row.player?.positions || []).map((p) => p.name).join('/') },
    { key: 'owner', label: 'Owner', sortable: true, render: (row) => row.team || '', sortValue: (row) => row.team || '' },
    { key: 'cost', label: 'Price', sortable: true, render: (row) => `$${Number(row.cost || 0).toFixed(2)}`, sortValue: (row) => Number(row.cost || 0) },
  ];

  return (
    <div className="app-shell">
      <NavBar leagueId={leagueId} numAdds={activeTeam?.statistics?.adds || 0} />
      <main className="container page-main">
        <div className="page-hero">
          <div>
            <p className="eyebrow">League {leagueId}</p>
            <h1 className="page-title">Draft Results</h1>
            <p className="page-subtitle">Review players won, owners, and final prices.</p>
          </div>
        </div>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Players Won</h2>
              <p className="panel-subtitle">Sortable results across the league.</p>
            </div>
          </div>
          <div className="panel-body">
            <SimpleTable columns={columns} rows={playersWon} rowKey="id" noDataText={isLoading ? 'Loading...' : 'No draft results yet.'} defaultPageSize={10} pageSizeOptions={[10, 25, 50, 100]} />
          </div>
        </section>
      </main>
    </div>
  );
}
