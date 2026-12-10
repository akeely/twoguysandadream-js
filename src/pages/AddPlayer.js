import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import NavBar from '../components/NavBar';
import SimpleTable from '../components/SimpleTable';
import { useAvailablePlayers, useMyTeam, useNominatePlayerMutation } from '../hooks/useLeagueData';

export default function AddPlayerPage() {
  const { leagueId } = useParams();
  const { data: availablePlayers = [], isLoading } = useAvailablePlayers(leagueId);
  const { data: activeTeam = { id: -1, statistics: { adds: 0 } } } = useMyTeam(leagueId);
  const nominateMutation = useNominatePlayerMutation(leagueId);
  const [alerts, setAlerts] = useState([]);
  const isCommissioner = !!activeTeam?.commissioner;

  useEffect(() => () => setAlerts([]), [leagueId]);

  const onAddPlayer = async (playerId, playerName, { commissioner = false } = {}) => {
    try {
      await nominateMutation.mutateAsync({ playerId, commissioner });
      setAlerts((prev) => [{
        type: 'success',
        text: `${commissioner ? 'Commissioner added' : 'Added'} ${playerName}`,
      }, ...prev]);
    } catch {
      setAlerts((prev) => [{
        type: 'danger',
        text: `${commissioner ? 'Commissioner adding' : 'Adding'} ${playerName} failed.`,
      }, ...prev]);
    }
  };

  const rows = (availablePlayers || []).map((player) => ({
    formattedPositions: (player.positions || []).map((p) => p.name).join('/'),
    ...player,
  }));

  const columns = [
    { key: 'rank', label: 'Rank', sortable: true, sortValue: (row) => Number(row.rank) || 0, render: (row) => row.rank },
    { key: 'name', label: 'Name', filter: 'text', filterPlaceholder: 'Filter name', sortable: true, render: (row) => row.name },
    { key: 'realTeam', label: 'Team', filter: 'text', filterPlaceholder: 'Filter team', sortable: true, render: (row) => row.realTeam },
    { key: 'formattedPositions', label: 'Positions', filter: 'text', filterPlaceholder: 'Filter positions', sortable: true, render: (row) => row.formattedPositions },
    {
      key: 'add',
      label: 'Action',
      align: 'center',
      width: isCommissioner ? 220 : 90,
      render: (row) => (
        <div className="action-buttons">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onAddPlayer(row.id, row.name)} title={`Add ${row.name}`} aria-label={`Add ${row.name}`}>
            + Add
          </button>
          {isCommissioner && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onAddPlayer(row.id, row.name, { commissioner: true })} title={`Commissioner add ${row.name}`} aria-label={`Commissioner add ${row.name}`}>
              + Commish Add
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="app-shell">
      <NavBar leagueId={leagueId} numAdds={activeTeam?.statistics?.adds || 0} />
      <main className="container page-main">
        <div className="page-hero">
          <div>
            <p className="eyebrow">League {leagueId}</p>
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
            {alerts.length > 0 && (
              <div className="alerts-stack">
                {alerts.map((a, i) => <div className={`alert alert-${a.type}`} key={`${a.type}-${a.text}-${i}`}>{a.text}</div>)}
              </div>
            )}
            <SimpleTable columns={columns} rows={rows} rowKey="id" noDataText={isLoading ? 'Loading...' : 'No available players found.'} defaultPageSize={10} pageSizeOptions={[10, 25, 50, 100]} />
          </div>
        </section>
      </main>
    </div>
  );
}
