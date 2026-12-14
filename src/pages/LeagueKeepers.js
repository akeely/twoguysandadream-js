import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';

import NavBar from '../components/NavBar';
import SimpleTable from '../components/SimpleTable';
import { useLeagueKeepers, useMyTeam } from '../hooks/useLeagueData';
import { formatMoney, tagLabel } from '../utils/keepers';

function contractText(contract) {
  if (!contract) return '';
  if (contract.broken || contract.yearsLeft === -2) {
    return `Type ${contract.type} · Broken · ${formatMoney(contract.currentCost)}`;
  }
  if (contract.yearsLeft === -1) {
    return `Type ${contract.type} · Expired · ${formatMoney(contract.currentCost)}`;
  }
  const yearsLeft = contract.yearsLeft > 0 ? contract.yearsLeft : 0;
  return `Type ${contract.type} · ${yearsLeft}/${contract.totalYears} yrs · ${formatMoney(contract.currentCost)}`;
}

export default function LeagueKeepersPage() {
  const { leagueId } = useParams();
  const { data: activeTeam } = useMyTeam(leagueId);
  const { data, isLoading, isError } = useLeagueKeepers(leagueId, { enabled: !!leagueId });

  const rows = useMemo(() => {
    const teams = data?.teams || [];
    return teams.flatMap((team) =>
      (team.players || []).map((entry) => ({
        id: `${team.teamId}-${entry.player.id}`,
        team: team.teamName,
        player: entry.player,
        price: entry.price,
        contract: entry.contract,
        tag: entry.tag,
      }))
    );
  }, [data]);

  const positions = useMemo(() => {
    const averages = data?.averages || {};
    const all = new Set([...Object.keys(averages.F || {}), ...Object.keys(averages.T || {})]);
    return [...all].sort();
  }, [data]);

  const columns = [
    {
      key: 'team',
      label: 'Team',
      sortable: true,
      filter: 'text',
      render: (row) => row.team,
    },
    {
      key: 'player',
      label: 'Player',
      sortable: true,
      filter: 'text',
      render: (row) => row.player?.name || '',
      sortValue: (row) => row.player?.name || '',
    },
    {
      key: 'positions',
      label: 'Positions',
      sortable: true,
      render: (row) => (row.player?.positions || []).map((position) => position.name).join('/'),
      sortValue: (row) => (row.player?.positions || []).map((position) => position.name).join('/'),
    },
    {
      key: 'price',
      label: 'Price',
      sortable: true,
      align: 'right',
      render: (row) => formatMoney(row.price),
      sortValue: (row) => Number(row.price || 0),
    },
    {
      key: 'contract',
      label: 'Contract',
      sortable: true,
      render: (row) => contractText(row.contract),
      sortValue: (row) => (row.contract ? `${row.contract.type}${row.contract.yearsLeft}` : ''),
    },
    {
      key: 'tag',
      label: 'Tag',
      sortable: true,
      render: (row) => (row.tag ? `${tagLabel(row.tag.type)} · ${formatMoney(row.tag.cost)}` : ''),
      sortValue: (row) => (row.tag ? row.tag.type : ''),
    },
  ];

  return (
    <div className="app-shell">
      <NavBar leagueId={leagueId} numAdds={activeTeam?.statistics?.adds || 0} />
      <main className="container page-main">
        <div className="page-hero">
          <div>
            <p className="eyebrow">League {leagueId}</p>
            <h1 className="page-title">League-wide Contracts</h1>
            <p className="page-subtitle">Review every team&apos;s keepers and tags.</p>
          </div>
          <div className="hero-meta">
            <Link className="btn btn-secondary btn-sm" to={`/league/${leagueId}/keepers`}>
              My keepers
            </Link>
          </div>
        </div>

        {isLoading ? (
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">Loading contracts...</div>
            </div>
          </section>
        ) : isError ? (
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">Loading contracts failed.</div>
            </div>
          </section>
        ) : !data?.available ? (
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">
                Keepers are only available once the draft is closed and the roster is finalized.
              </div>
            </div>
          </section>
        ) : (
          <>
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Contracts and Tags</h2>
                  <p className="panel-subtitle">Only players given a contract or tag are shown.</p>
                </div>
              </div>
              <div className="panel-body">
                <SimpleTable
                  columns={columns}
                  rows={rows}
                  rowKey="id"
                  noDataText="No keepers have been selected yet."
                  defaultPageSize={25}
                  pageSizeOptions={[10, 25, 50, 100]}
                />
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Tag Averages by Position</h2>
                  <p className="panel-subtitle">The league average used when it beats a 20% raise.</p>
                </div>
              </div>
              <div className="panel-body">
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Position</th>
                        <th className="text-right">Franchise</th>
                        <th className="text-right">Transition</th>
                      </tr>
                    </thead>
                    <tbody>
                      {positions.length === 0 ? (
                        <tr>
                          <td colSpan="3" className="empty-cell">No final roster prices yet.</td>
                        </tr>
                      ) : (
                        positions.map((position) => (
                          <tr key={position}>
                            <td>{position}</td>
                            <td className="text-right">{formatMoney(data.averages?.F?.[position] || 0)}</td>
                            <td className="text-right">{formatMoney(data.averages?.T?.[position] || 0)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
