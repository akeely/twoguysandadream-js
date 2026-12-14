import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import NavBar from '../components/NavBar';
import KeeperRulesPanel from '../components/KeeperRulesPanel';
import {
  useCommissionerSettingsMutation,
  useCommissionerState,
  useCommissionerStatusMutation,
  useMyTeam,
  useTeamAddsMutation,
} from '../hooks/useLeagueData';

const EMPTY_SETTINGS = {
  auctionLength: '',
  bidTimeExtension: '',
  bidTimeBuffer: '',
};

function errorMessage(error, fallback) {
  if (error?.response?.status === 403) {
    return 'Only the commissioner of this league can use these tools.';
  }
  return fallback;
}

export default function CommissionerToolsPage() {
  const { leagueId } = useParams();
  const { data: activeTeam, isLoading: teamLoading } = useMyTeam(leagueId);
  const isCommissioner = !!activeTeam?.commissioner;
  const { data: state, isLoading, isError, error } = useCommissionerState(leagueId, {
    enabled: isCommissioner,
    refetchInterval: 3000,
  });

  const statusMutation = useCommissionerStatusMutation(leagueId);
  const settingsMutation = useCommissionerSettingsMutation(leagueId);
  const addsMutation = useTeamAddsMutation(leagueId);

  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [addsDraft, setAddsDraft] = useState({});
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (!state) return;
    setSettings({
      auctionLength: String(state.auctionLength ?? ''),
      bidTimeExtension: String(state.bidTimeExtension ?? ''),
      bidTimeBuffer: String(state.bidTimeBuffer ?? ''),
    });
    setAddsDraft(Object.fromEntries((state.teams || []).map((team) => [team.id, String(team.adds)])));
  }, [state]);

  const updateSettingsField = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const updateAddsDraft = (teamId, value) => {
    setAddsDraft((prev) => ({ ...prev, [teamId]: value }));
  };

  const toggleDraft = async () => {
    setAlert(null);
    const status = state?.paused ? 'open' : 'paused';
    try {
      await statusMutation.mutateAsync({ status });
      setAlert({ type: 'success', text: status === 'paused' ? 'The draft is paused.' : 'The draft is live again.' });
    } catch (requestError) {
      setAlert({ type: 'danger', text: errorMessage(requestError, 'Changing the draft status failed.') });
    }
  };

  const saveSettings = async (event) => {
    event.preventDefault();
    setAlert(null);

    const auctionLength = Number(settings.auctionLength);
    const bidTimeExtension = Number(settings.bidTimeExtension);
    const bidTimeBuffer = Number(settings.bidTimeBuffer);

    if (!Number.isFinite(auctionLength) || auctionLength <= 0
        || !Number.isFinite(bidTimeExtension) || bidTimeExtension <= 0
        || !Number.isFinite(bidTimeBuffer) || bidTimeBuffer < 0) {
      setAlert({ type: 'danger', text: 'Auction length and bid extension must be positive, and the buffer cannot be negative.' });
      return;
    }

    try {
      await settingsMutation.mutateAsync({ auctionLength, bidTimeExtension, bidTimeBuffer });
      setAlert({ type: 'success', text: 'Draft timing saved.' });
    } catch (requestError) {
      setAlert({ type: 'danger', text: errorMessage(requestError, 'Saving the draft timing failed.') });
    }
  };

  const saveAdds = async (team) => {
    setAlert(null);
    const adds = Number(addsDraft[team.id]);

    if (!Number.isInteger(adds) || adds < 0) {
      setAlert({ type: 'danger', text: `Adds for ${team.name} must be a whole number that is zero or more.` });
      return;
    }

    try {
      await addsMutation.mutateAsync({ teamId: team.id, adds });
      setAlert({ type: 'success', text: `Adds for ${team.name} saved.` });
    } catch (requestError) {
      setAlert({ type: 'danger', text: errorMessage(requestError, `Saving adds for ${team.name} failed.`) });
    }
  };

  if (teamLoading) {
    return (
      <div className="app-shell">
        <NavBar leagueId={leagueId} />
        <main className="container page-main">
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">Loading commissioner tools...</div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (!isCommissioner) {
    return (
      <div className="app-shell">
        <NavBar leagueId={leagueId} />
        <main className="container page-main">
          <div className="page-hero">
            <div>
              <p className="eyebrow">League {leagueId}</p>
              <h1 className="page-title">Commissioner Tools</h1>
              <p className="page-subtitle">These tools are only available to the league commissioner.</p>
            </div>
          </div>
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">
                You are not the commissioner of this league. <Link to={`/league/${leagueId}/auction`}>Return to the auction</Link>.
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <NavBar leagueId={leagueId} numAdds={activeTeam?.statistics?.adds || 0} />
      <main className="container page-main">
        <div className="page-hero">
          <div>
            <p className="eyebrow">League {leagueId}</p>
            <h1 className="page-title">Commissioner Tools</h1>
            <p className="page-subtitle">Pause the draft, adjust the draft clock, and manage each team&apos;s adds.</p>
          </div>
          <div className="hero-meta">
            <span className={`status-pill ${state?.paused ? 'is-paused' : 'is-live'}`}>
              {state?.paused ? 'Paused' : 'Live'}
            </span>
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
              <div className="empty-state">Loading commissioner tools...</div>
            </div>
          </section>
        ) : isError || !state ? (
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">
                {errorMessage(error, 'Loading the commissioner tools failed.')} <Link to={`/league/${leagueId}/auction`}>Return to the auction</Link>.
              </div>
            </div>
          </section>
        ) : (
          <>
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Draft Status</h2>
                  <p className="panel-subtitle">Pausing keeps open auctions and bids available until the draft resumes.</p>
                </div>
              </div>
              <div className="panel-body success-panel-body">
                <div>
                  <p className="muted small-text">
                    The draft is currently <strong>{state.paused ? 'paused' : 'live'}</strong>.
                  </p>
                </div>
                <button
                  className={`btn ${state.paused ? 'btn-primary' : 'btn-secondary'}`}
                  type="button"
                  onClick={toggleDraft}
                  disabled={statusMutation.isPending}
                >
                  {statusMutation.isPending ? 'Saving...' : state.paused ? 'Resume Draft' : 'Pause Draft'}
                </button>
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Draft Timing</h2>
                  <p className="panel-subtitle">New auctions and bids use these times. Changes apply going forward.</p>
                </div>
              </div>
              <form onSubmit={saveSettings}>
                <div className="panel-body">
                  <div className="form-grid">
                    <label className="form-field">
                      <span className="form-label">Auction length (seconds)</span>
                      <input
                        className="input"
                        type="number"
                        min="1"
                        step="1"
                        value={settings.auctionLength}
                        onChange={(event) => updateSettingsField('auctionLength', event.target.value)}
                      />
                      <span className="form-hint">How long a newly nominated player stays up for auction.</span>
                    </label>

                    <label className="form-field">
                      <span className="form-label">Bid extension (seconds)</span>
                      <input
                        className="input"
                        type="number"
                        min="1"
                        step="1"
                        value={settings.bidTimeExtension}
                        onChange={(event) => updateSettingsField('bidTimeExtension', event.target.value)}
                      />
                      <span className="form-hint">The time an auction is extended to after a late bid.</span>
                    </label>

                    <label className="form-field">
                      <span className="form-label">Bid buffer (seconds)</span>
                      <input
                        className="input"
                        type="number"
                        min="0"
                        step="1"
                        value={settings.bidTimeBuffer}
                        onChange={(event) => updateSettingsField('bidTimeBuffer', event.target.value)}
                      />
                      <span className="form-hint">Bids within this window extend the auction.</span>
                    </label>
                  </div>
                </div>
                <div className="panel-body form-actions">
                  <button className="btn btn-primary" type="submit" disabled={settingsMutation.isPending}>
                    {settingsMutation.isPending ? 'Saving...' : 'Save Timing'}
                  </button>
                </div>
              </form>
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Team Adds</h2>
                  <p className="panel-subtitle">Set how many adds each team has left.</p>
                </div>
              </div>
              <div className="panel-body">
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Team</th>
                        <th className="text-right">Adds</th>
                        <th className="text-right">Save</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(state.teams || []).length === 0 ? (
                        <tr>
                          <td colSpan="3" className="empty-cell">This league has no teams.</td>
                        </tr>
                      ) : (
                        state.teams.map((team) => (
                          <tr key={team.id}>
                            <td><span className="team-name">{team.name}</span></td>
                            <td className="text-right">
                              <input
                                className="input input-sm adds-input"
                                type="number"
                                min="0"
                                step="1"
                                value={addsDraft[team.id] ?? ''}
                                onChange={(event) => updateAddsDraft(team.id, event.target.value)}
                                aria-label={`Adds for ${team.name}`}
                              />
                            </td>
                            <td className="text-right">
                              <button
                                className="btn btn-secondary btn-sm"
                                type="button"
                                onClick={() => saveAdds(team)}
                                disabled={addsMutation.isPending}
                              >
                                Save
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <KeeperRulesPanel leagueId={leagueId} enabled={isCommissioner} />
          </>
        )}
      </main>
    </div>
  );
}
