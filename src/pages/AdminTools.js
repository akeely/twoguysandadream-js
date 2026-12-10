import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import NavBar from '../components/NavBar';
import { useAdminUsers, useCreateLeagueMutation, useOwner } from '../hooks/useLeagueData';

function baseRosterSize(sport) {
  return sport === 'baseball' ? 8 : 6;
}

function defaultTeamName(user) {
  const name = (user.name || '').trim();
  if (name && name.toLowerCase() !== 'tmp user') return name;
  return (user.username || '').split('@')[0];
}

function displayName(user) {
  const name = (user.name || '').trim();
  if (name && name.toLowerCase() !== 'tmp user') return name;
  return user.username || `User ${user.id}`;
}

const INITIAL_FORM = {
  name: '',
  sport: 'football',
  draftType: 'auction',
  salaryCap: '200',
  auctionLength: '120',
  bidTimeExtension: '60',
  bidTimeBuffer: '60',
  rosterSize: '16',
};

export default function AdminToolsPage() {
  const { data: owner, isLoading: ownerLoading } = useOwner();
  const isAdmin = !!owner?.admin;
  const { data: users = [], isLoading: usersLoading } = useAdminUsers({ enabled: isAdmin });
  const createLeague = useCreateLeagueMutation();

  const [form, setForm] = useState(INITIAL_FORM);
  const [selected, setSelected] = useState({});
  const [commissionerId, setCommissionerId] = useState('');
  const [alert, setAlert] = useState(null);
  const [created, setCreated] = useState(null);

  const selectedUsers = useMemo(
    () => users.filter((user) => Object.prototype.hasOwnProperty.call(selected, String(user.id))),
    [users, selected],
  );

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const changeSport = (sport) => {
    setForm((prev) => ({
      ...prev,
      sport,
      rosterSize: String(Math.max(Number(prev.rosterSize) || 0, baseRosterSize(sport))),
    }));
  };

  const toggleUser = (user) => {
    const id = String(user.id);
    const isSelected = Object.prototype.hasOwnProperty.call(selected, id);

    setSelected((prev) => {
      const next = { ...prev };
      if (isSelected) {
        delete next[id];
      } else {
        next[id] = { name: defaultTeamName(user) };
      }
      return next;
    });

    if (isSelected) {
      if (commissionerId === id) {
        const remaining = Object.keys(selected).filter((selectedId) => selectedId !== id);
        setCommissionerId(remaining[0] || '');
      }
    } else if (!commissionerId) {
      setCommissionerId(id);
    }
  };

  const changeTeamName = (id, name) => {
    setSelected((prev) => ({ ...prev, [id]: { ...prev[id], name } }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setAlert(null);
    setCreated(null);

    const teams = Object.entries(selected).map(([userId, team]) => ({
      userId: Number(userId),
      name: team.name.trim(),
    }));

    if (!form.name.trim()) {
      setAlert({ type: 'danger', text: 'Enter a league name.' });
      return;
    }
    if (teams.length === 0) {
      setAlert({ type: 'danger', text: 'Select at least one user to give a team.' });
      return;
    }
    if (!commissionerId) {
      setAlert({ type: 'danger', text: 'Choose a commissioner from the selected users.' });
      return;
    }

    const payload = {
      name: form.name.trim(),
      sport: form.sport,
      draftType: form.draftType,
      salaryCap: Number(form.salaryCap),
      auctionLength: Number(form.auctionLength),
      bidTimeExtension: Number(form.bidTimeExtension),
      bidTimeBuffer: Number(form.bidTimeBuffer),
      rosterSize: Number(form.rosterSize),
      ownerId: Number(commissionerId),
      teams,
    };

    try {
      const response = await createLeague.mutateAsync(payload);
      setCreated(response.data);
      setAlert({ type: 'success', text: `Created league ${payload.name}.` });
      setForm((prev) => ({ ...prev, name: '' }));
      setSelected({});
      setCommissionerId('');
    } catch (error) {
      const status = error?.response?.status;
      setAlert({
        type: 'danger',
        text:
          status === 403
            ? 'Only administrators can create leagues.'
            : 'Creating the league failed. Check the settings and try again.',
      });
    }
  };

  if (ownerLoading) {
    return (
      <div className="app-shell">
        <NavBar />
        <main className="container page-main">
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">Loading admin tools...</div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="app-shell">
        <NavBar />
        <main className="container page-main">
          <div className="page-hero">
            <div>
              <p className="eyebrow">Administration</p>
              <h1 className="page-title">Admin Tools</h1>
              <p className="page-subtitle">
                These tools are only available to league administrators.
              </p>
            </div>
          </div>
          <section className="panel">
            <div className="panel-body">
              <div className="empty-state">
                You do not have access to admin tools. <Link to="/">Return home</Link>.
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <NavBar />
      <main className="container page-main">
        <div className="page-hero">
          <div>
            <p className="eyebrow">Administration</p>
            <h1 className="page-title">Admin Tools</h1>
            <p className="page-subtitle">
              Create a league, choose which users get teams, and set the draft rules.
            </p>
          </div>
        </div>

        {alert && (
          <div className="alerts-stack">
            <div className={`alert alert-${alert.type}`}>{alert.text}</div>
          </div>
        )}

        {created && (
          <section className="panel">
            <div className="panel-body success-panel-body">
              <div>
                <h2 className="panel-title">League created</h2>
                <p className="panel-subtitle">
                  {created.name} is ready with its teams and settings.
                </p>
              </div>
              <Link className="btn btn-primary" to={`/league/${created.id}/auction`}>
                Open league {created.id}
              </Link>
            </div>
          </section>
        )}

        <form onSubmit={onSubmit}>
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">League Settings</h2>
                <p className="panel-subtitle">The rules every team in the league will use.</p>
              </div>
            </div>
            <div className="panel-body">
              <div className="form-grid">
                <label className="form-field form-field-wide">
                  <span className="form-label">League name</span>
                  <input
                    className="input"
                    maxLength={50}
                    value={form.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="Sunday Auction League"
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Sport</span>
                  <select
                    className="input"
                    value={form.sport}
                    onChange={(event) => changeSport(event.target.value)}
                  >
                    <option value="football">Football</option>
                    <option value="baseball">Baseball</option>
                  </select>
                </label>

                <label className="form-field">
                  <span className="form-label">Draft type</span>
                  <select
                    className="input"
                    value={form.draftType}
                    onChange={(event) => updateField('draftType', event.target.value)}
                  >
                    <option value="auction">Auction</option>
                    <option value="rfa">RFA</option>
                  </select>
                </label>

                <label className="form-field">
                  <span className="form-label">Salary cap</span>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    step="1"
                    value={form.salaryCap}
                    onChange={(event) => updateField('salaryCap', event.target.value)}
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Roster size</span>
                  <input
                    className="input"
                    type="number"
                    min={baseRosterSize(form.sport)}
                    step="1"
                    value={form.rosterSize}
                    onChange={(event) => updateField('rosterSize', event.target.value)}
                  />
                  <span className="form-hint">
                    At least {baseRosterSize(form.sport)} spots for {form.sport}.
                  </span>
                </label>

                <label className="form-field">
                  <span className="form-label">Auction length (seconds)</span>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    step="1"
                    value={form.auctionLength}
                    onChange={(event) => updateField('auctionLength', event.target.value)}
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Bid extension (seconds)</span>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    step="1"
                    value={form.bidTimeExtension}
                    onChange={(event) => updateField('bidTimeExtension', event.target.value)}
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Bid buffer (seconds)</span>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    step="1"
                    value={form.bidTimeBuffer}
                    onChange={(event) => updateField('bidTimeBuffer', event.target.value)}
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Commissioner</span>
                  <select
                    className="input"
                    value={commissionerId}
                    disabled={selectedUsers.length === 0}
                    onChange={(event) => setCommissionerId(event.target.value)}
                  >
                    <option value="">
                      {selectedUsers.length === 0 ? 'Select users first' : 'Choose a commissioner'}
                    </option>
                    {selectedUsers.map((user) => (
                      <option key={user.id} value={user.id}>
                        {displayName(user)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Teams</h2>
                <p className="panel-subtitle">
                  Select the users who will play, then name each team.
                </p>
              </div>
            </div>
            <div className="panel-body">
              {usersLoading ? (
                <div className="empty-state">Loading users...</div>
              ) : users.length === 0 ? (
                <div className="empty-state">No users have registered yet.</div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table admin-team-table">
                    <thead>
                      <tr>
                        <th className="check-column" aria-label="Include" />
                        <th>User</th>
                        <th>Team name</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => {
                        const id = String(user.id);
                        const isSelected = Object.prototype.hasOwnProperty.call(selected, id);
                        return (
                          <tr key={user.id} className={isSelected ? 'row-selected' : ''}>
                            <td className="check-column">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleUser(user)}
                                aria-label={`Give ${displayName(user)} a team`}
                              />
                            </td>
                            <td>
                              <div className="team-name-cell">
                                <span className="team-name">{displayName(user)}</span>
                                {user.admin && <span className="chip">Admin</span>}
                              </div>
                              <div className="muted small-text">{user.username}</div>
                            </td>
                            <td>
                              {isSelected ? (
                                <input
                                  className="input input-sm"
                                  maxLength={50}
                                  value={selected[id].name}
                                  onChange={(event) => changeTeamName(id, event.target.value)}
                                  aria-label={`Team name for ${displayName(user)}`}
                                />
                              ) : (
                                <span className="muted small-text">Not playing</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          <div className="form-actions">
            <Link className="btn btn-secondary" to="/">
              Cancel
            </Link>
            <button className="btn btn-primary" type="submit" disabled={createLeague.isPending}>
              {createLeague.isPending ? 'Creating...' : 'Create League'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
