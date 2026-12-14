import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import NavBar from '../components/NavBar';
import {
  useKeeperTeam,
  useMyTeam,
  useSaveKeeperContractsMutation,
  useSaveKeeperTagMutation,
} from '../hooks/useLeagueData';
import {
  buildContractSelections,
  formatMoney,
  initialContractDrafts,
  initialTagDraft,
  isTeamLocked,
  tagCost,
  yearOptions,
} from '../utils/keepers';

function errorMessage(error, fallback) {
  const status = error?.response?.status;
  if (status === 403) return 'Only a team owner can manage keepers in this league.';
  if (error?.response?.data?.message) return error.response.data.message;
  return fallback;
}

function contractSummary(contract) {
  if (!contract) return 'None';
  if (contract.broken || contract.yearsLeft === -2) return `Type ${contract.type} · Broken`;
  if (contract.yearsLeft === -1) return `Type ${contract.type} · Expired`;
  const yearsLeft = contract.yearsLeft > 0 ? contract.yearsLeft : 0;
  return `Type ${contract.type} · ${yearsLeft} of ${contract.totalYears} year(s)`;
}

export default function KeepersPage() {
  const { leagueId } = useParams();
  const { data: activeTeam } = useMyTeam(leagueId);
  const { data, isLoading, isError, error } = useKeeperTeam(leagueId, {
    enabled: !!leagueId,
  });

  const contractsMutation = useSaveKeeperContractsMutation(leagueId);
  const tagMutation = useSaveKeeperTagMutation(leagueId);

  const [drafts, setDrafts] = useState({});
  const [tagDraft, setTagDraft] = useState({ playerId: '', type: '' });
  const [alert, setAlert] = useState(null);

  const players = useMemo(() => data?.players || [], [data]);
  const contractTypes = useMemo(() => data?.contractTypes || [], [data]);
  const locked = isTeamLocked(data);

  useEffect(() => {
    if (!data?.available) return;
    setDrafts(initialContractDrafts(data.players || []));
    setTagDraft(initialTagDraft(data.players || []));
  }, [data]);

  const contractTypeById = useMemo(
    () => Object.fromEntries(contractTypes.map((type) => [type.type, type])),
    [contractTypes]
  );

  const tagCandidates = useMemo(
    () => players.filter((entry) => entry.tag || entry.tagEligible),
    [players]
  );

  const selectedTagPlayer = tagDraft.playerId
    ? players.find((entry) => String(entry.player.id) === String(tagDraft.playerId))
    : null;

  const updateContractType = (playerId, type) => {
    const typeDef = contractTypeById[type];
    setDrafts((prev) => {
      const existing = prev[playerId] || {};
      const years = typeDef && yearOptions(typeDef).includes(Number(existing.years)) ? existing.years : '';
      return { ...prev, [playerId]: { type, years } };
    });
  };

  const updateContractYears = (playerId, years) => {
    setDrafts((prev) => ({ ...prev, [playerId]: { ...(prev[playerId] || {}), years } }));
  };

  const validate = () => {
    for (const entry of players) {
      if (entry.contract?.locked || String(entry.player.id) === String(tagDraft.playerId)) continue;
      const draft = drafts[entry.player.id] || {};
      if (!draft.type && !draft.years) continue;
      const typeDef = contractTypeById[draft.type];
      if (!typeDef) return `Choose a contract type for ${entry.player.name}.`;
      if (!draft.years) return `Choose a contract length for ${entry.player.name}.`;
      const years = Number(draft.years);
      if (years < typeDef.minYears || years > typeDef.maxYears) {
        return `Type ${typeDef.type} contracts must be between ${typeDef.minYears} and ${typeDef.maxYears} years.`;
      }
    }
    if (tagDraft.playerId && !tagDraft.type) {
      return 'Choose a franchise or transition tag for the selected player.';
    }
    return null;
  };

  const save = async (lock) => {
    setAlert(null);
    const problem = validate();
    if (problem) {
      setAlert({ type: 'danger', text: problem });
      return;
    }

    const contracts = buildContractSelections(players, drafts, tagDraft.playerId || null);

    try {
      await contractsMutation.mutateAsync({ contracts, lock });
      await tagMutation.mutateAsync({
        playerId: tagDraft.playerId ? Number(tagDraft.playerId) : null,
        type: tagDraft.playerId ? tagDraft.type : null,
        lock,
      });
      setAlert({ type: 'success', text: lock ? 'Keepers locked.' : 'Keepers saved.' });
    } catch (requestError) {
      setAlert({ type: 'danger', text: errorMessage(requestError, 'Saving keepers failed.') });
    }
  };

  const saving = contractsMutation.isPending || tagMutation.isPending;

  return (
    <div className="app-shell">
      <NavBar leagueId={leagueId} numAdds={activeTeam?.statistics?.adds || 0} />
      <main className="container page-main">
        <div className="page-hero">
          <div>
            <p className="eyebrow">League {leagueId}</p>
            <h1 className="page-title">Keepers</h1>
            <p className="page-subtitle">
              Assign contracts and a franchise or transition tag from your finalized roster.
            </p>
          </div>
          <div className="hero-meta">
            {data?.available && (
              <Link className="btn btn-secondary btn-sm" to={`/league/${leagueId}/keepers/league`}>
                League-wide contracts
              </Link>
            )}
          </div>
        </div>

        {alert && (
          <div className="alerts-stack">
            <div className={`alert alert-${alert.type}`}>{alert.text}</div>
          </div>
        )}

        {isLoading ? (
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">Loading keepers...</div>
            </div>
          </section>
        ) : isError ? (
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">
                {errorMessage(error, 'Loading keepers failed.')}{' '}
                <Link to={`/league/${leagueId}/results`}>Return to the draft results</Link>.
              </div>
            </div>
          </section>
        ) : !data?.available ? (
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">
                Keeper selection is only available once the draft is closed and the roster is finalized.
              </div>
            </div>
          </section>
        ) : (
          <>
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">{data.teamName}</h2>
                  <p className="panel-subtitle">
                    {locked
                      ? 'Your keepers are locked.'
                      : 'Pick a contract type and length for each player you want to keep.'}
                  </p>
                </div>
                {locked && <span className="status-pill is-paused">Locked</span>}
              </div>

              <div className="panel-body">
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Player</th>
                        <th>Positions</th>
                        <th>Current</th>
                        <th>Contract</th>
                        <th className="text-right">Years</th>
                        <th className="text-right">Projected costs</th>
                      </tr>
                    </thead>
                    <tbody>
                      {players.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="empty-cell">Your finalized roster is empty.</td>
                        </tr>
                      ) : (
                        players.map((entry) => {
                          const playerId = entry.player.id;
                          const draft = drafts[playerId] || {};
                          const typeDef = contractTypeById[draft.type];
                          const isTagged = String(tagDraft.playerId) === String(playerId);
                          const contractLocked = !!entry.contract?.locked;
                          const disabled = locked || contractLocked || isTagged;
                          const options = typeDef ? yearOptions(typeDef) : [];

                          return (
                            <tr key={playerId}>
                              <td>
                                <span className="player-name">{entry.player.name}</span>
                                <span className="muted small-text">{entry.player.realTeam || ''}</span>
                              </td>
                              <td>{(entry.player.positions || []).map((position) => position.name).join('/')}</td>
                              <td>{formatMoney(entry.cost)}</td>
                              <td>
                                {contractLocked ? (
                                  <span>{contractSummary(entry.contract)}</span>
                                ) : (
                                  <select
                                    className="input input-sm"
                                    value={draft.type || ''}
                                    onChange={(event) => updateContractType(playerId, event.target.value)}
                                    disabled={disabled}
                                    aria-label={`Contract type for ${entry.player.name}`}
                                  >
                                    <option value="">No contract</option>
                                    {contractTypes.map((type) => (
                                      <option key={type.type} value={type.type}>
                                        {type.type} ({type.minYears}-{type.maxYears} yrs, {type.contracts} slot
                                        {type.contracts === 1 ? '' : 's'})
                                      </option>
                                    ))}
                                  </select>
                                )}
                                {isTagged && <span className="badge">Tagged</span>}
                              </td>
                              <td className="text-right">
                                {contractLocked ? (
                                  entry.contract.yearsLeft
                                ) : (
                                  <select
                                    className="input input-sm"
                                    value={draft.years || ''}
                                    onChange={(event) => updateContractYears(playerId, event.target.value)}
                                    disabled={disabled || !typeDef}
                                    aria-label={`Contract years for ${entry.player.name}`}
                                  >
                                    <option value="">-</option>
                                    {options.map((year) => (
                                      <option key={year} value={year}>{year}</option>
                                    ))}
                                  </select>
                                )}
                              </td>
                              <td className="text-right">
                                {contractLocked ? (
                                  formatMoney(entry.contract.currentCost)
                                ) : (
                                  (entry.yearCosts || [])
                                    .slice(0, Math.max(1, Number(draft.years || 1)))
                                    .map(formatMoney)
                                    .join(' → ')
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {!locked && (
                <div className="panel-body form-actions">
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => save(false)}
                    disabled={saving}
                  >
                    {contractsMutation.isPending ? 'Saving...' : 'Save Keepers'}
                  </button>
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => save(true)}
                    disabled={saving}
                  >
                    {tagMutation.isPending ? 'Locking...' : 'Save and Lock'}
                  </button>
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Franchise / Transition Tag</h2>
                  <p className="panel-subtitle">
                    A tag pays the higher of a 20% raise and the league average at the player&apos;s position.
                    You can tag one player, and a player cannot be tagged twice in a row.
                  </p>
                </div>
              </div>
              <div className="panel-body">
                <div className="form-grid">
                  <label className="form-field">
                    <span className="form-label">Player</span>
                    <select
                      className="input"
                      value={tagDraft.playerId}
                      onChange={(event) => setTagDraft({ playerId: event.target.value, type: event.target.value ? 'F' : '' })}
                      disabled={locked}
                    >
                      <option value="">No tag</option>
                      {tagCandidates.map((entry) => (
                        <option key={entry.player.id} value={entry.player.id}>
                          {entry.player.name}
                          {entry.tag ? ` (${entry.tag.type === 'F' ? 'Franchise' : 'Transition'})` : ''}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="form-field">
                    <span className="form-label">Tag type</span>
                    <select
                      className="input"
                      value={tagDraft.type}
                      onChange={(event) => setTagDraft((prev) => ({ ...prev, type: event.target.value }))}
                      disabled={locked || !tagDraft.playerId}
                    >
                      <option value="">-</option>
                      <option value="F">Franchise</option>
                      <option value="T">Transition</option>
                    </select>
                  </label>

                  <label className="form-field">
                    <span className="form-label">Tag cost</span>
                    <input
                      className="input"
                      type="text"
                      readOnly
                      value={
                        selectedTagPlayer && tagDraft.type
                          ? formatMoney(tagCost(selectedTagPlayer, tagDraft.type))
                          : '-'
                      }
                    />
                  </label>
                </div>
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Keeper Rules</h2>
                  <p className="panel-subtitle">Set by the commissioner for this league.</p>
                </div>
              </div>
              <div className="panel-body">
                <p className="muted small-text">
                  Yearly increase: <strong>{Number(data.settings?.increase || 0).toFixed(3)}x</strong>
                </p>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Years</th>
                        <th>Contracts</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contractTypes.map((type) => (
                        <tr key={type.type}>
                          <td>{type.type}</td>
                          <td>{type.minYears}-{type.maxYears}</td>
                          <td>{type.contracts}</td>
                        </tr>
                      ))}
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
