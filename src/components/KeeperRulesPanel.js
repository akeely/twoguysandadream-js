import React, { useEffect, useState } from 'react';

import {
  useCommissionerKeeperSettings,
  useUpdateKeeperSettingsMutation,
} from '../hooks/useLeagueData';

const EMPTY_TYPE = { minYears: '1', maxYears: '3', contracts: '1' };

/**
 * The backend sorts contract types by max years (descending) and then min years before assigning A, B, C... letters.
 * Mirror that ordering so the letters previewed here match what owners will see.
 */
function typeLetters(types) {
  const ordered = types.map((type, index) => ({
    index,
    maxYears: Number(type.maxYears),
    minYears: Number(type.minYears),
  }));
  ordered.sort((left, right) => {
    const leftMax = Number.isFinite(left.maxYears) ? left.maxYears : -Infinity;
    const rightMax = Number.isFinite(right.maxYears) ? right.maxYears : -Infinity;
    if (leftMax !== rightMax) return rightMax - leftMax;
    const leftMin = Number.isFinite(left.minYears) ? left.minYears : Infinity;
    const rightMin = Number.isFinite(right.minYears) ? right.minYears : Infinity;
    return leftMin - rightMin;
  });
  const letters = new Array(types.length);
  ordered.forEach((entry, position) => {
    letters[entry.index] = String.fromCharCode(65 + position);
  });
  return letters;
}

function errorMessage(error, fallback) {
  if (error?.response?.status === 403) {
    return 'Only the commissioner of this league can change these rules.';
  }
  if (error?.response?.data?.message) return error.response.data.message;
  return fallback;
}

export default function KeeperRulesPanel({ leagueId, enabled }) {
  const { data, isLoading, isError, error } = useCommissionerKeeperSettings(leagueId, { enabled });
  const mutation = useUpdateKeeperSettingsMutation(leagueId);

  const [increase, setIncrease] = useState('1.100');
  const [locked, setLocked] = useState(false);
  const [types, setTypes] = useState([{ ...EMPTY_TYPE }]);
  const [prices, setPrices] = useState([]);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (!data) return;
    setIncrease(String(data.settings?.increase ?? '1.100'));
    setLocked(!!data.settings?.locked);
    setTypes(
      (data.contractTypes || []).map((type) => ({
        minYears: String(type.minYears),
        maxYears: String(type.maxYears),
        contracts: String(type.contracts),
      }))
    );
    setPrices(
      Object.entries(data.settings?.faPrices || {}).map(([position, price]) => ({
        position,
        price: String(price),
      }))
    );
  }, [data]);

  const updateType = (index, field, value) => {
    setTypes((prev) => prev.map((type, i) => (i === index ? { ...type, [field]: value } : type)));
  };

  const updatePrice = (index, field, value) => {
    setPrices((prev) => prev.map((price, i) => (i === index ? { ...price, [field]: value } : price)));
  };

  const save = async (event) => {
    event.preventDefault();
    setAlert(null);

    const parsedIncrease = Number(increase);
    if (!Number.isFinite(parsedIncrease) || parsedIncrease <= 0) {
      setAlert({ type: 'danger', text: 'The keeper increase must be greater than zero.' });
      return;
    }
    if (types.length === 0) {
      setAlert({ type: 'danger', text: 'At least one contract type is required.' });
      return;
    }

    const slots = [];
    for (const type of types) {
      const minYears = Number(type.minYears);
      const maxYears = Number(type.maxYears);
      const contracts = Number(type.contracts);
      if (!Number.isInteger(minYears) || minYears < 1
          || !Number.isInteger(maxYears) || maxYears < minYears
          || !Number.isInteger(contracts) || contracts < 1) {
        setAlert({ type: 'danger', text: 'Each contract type needs a valid year range and at least one contract.' });
        return;
      }
      slots.push({ minYears, maxYears, contracts });
    }

    const faPrices = {};
    for (const entry of prices) {
      if (!entry.position.trim()) continue;
      const price = Number(entry.price);
      if (!Number.isFinite(price) || price < 0) {
        setAlert({ type: 'danger', text: 'Free agent prices must be zero or more.' });
        return;
      }
      faPrices[entry.position.trim().toUpperCase()] = price;
    }

    try {
      await mutation.mutateAsync({ increase: parsedIncrease, locked, slots, faPrices });
      setAlert({ type: 'success', text: 'Keeper rules saved.' });
    } catch (requestError) {
      setAlert({ type: 'danger', text: errorMessage(requestError, 'Saving keeper rules failed.') });
    }
  };

  const letters = typeLetters(types);

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Keeper Rules</h2>
          <p className="panel-subtitle">
            Contract types, the yearly cost increase, and free agent prices for keeper selection.
          </p>
        </div>
        {data && (
          <span className={`status-pill ${data.finalized ? 'is-live' : 'is-paused'}`}>
            {data.finalized ? 'Rosters finalized' : 'Draft not finalized'}
          </span>
        )}
      </div>

      {alert && (
        <div className="panel-body">
          <div className={`alert alert-${alert.type}`}>{alert.text}</div>
        </div>
      )}

      {isLoading ? (
        <div className="panel-body">
          <div className="empty-state">Loading keeper rules...</div>
        </div>
      ) : isError ? (
        <div className="panel-body">
          <div className="empty-state">{errorMessage(error, 'Loading keeper rules failed.')}</div>
        </div>
      ) : (
        <form onSubmit={save}>
          <div className="panel-body">
            <div className="form-grid">
              <label className="form-field">
                <span className="form-label">Yearly increase</span>
                <input
                  className="input"
                  type="number"
                  min="0.001"
                  step="0.001"
                  value={increase}
                  onChange={(event) => setIncrease(event.target.value)}
                />
                <span className="form-hint">Multiplier applied to a player cost each keeper year, e.g. 1.100.</span>
              </label>

              <label className="form-field">
                <span className="form-label">League keeper lock</span>
                <select
                  className="input"
                  value={locked ? 'yes' : 'no'}
                  onChange={(event) => setLocked(event.target.value === 'yes')}
                >
                  <option value="no">Owners can change keepers</option>
                  <option value="yes">Lock all keeper changes</option>
                </select>
                <span className="form-hint">Locking the league stops every team from editing keepers.</span>
              </label>
            </div>
          </div>

          <div className="panel-body">
            <h3 className="panel-subsection-title">Contract Types</h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Min years</th>
                    <th>Max years</th>
                    <th>Contracts</th>
                    <th className="text-right">Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {types.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="empty-cell">No contract types configured.</td>
                    </tr>
                  ) : (
                    types.map((type, index) => {
                      const letter = letters[index];
                      return (
                        <tr key={index}>
                          <td>{letter}</td>
                          <td>
                            <input
                              className="input input-sm"
                              type="number"
                              min="1"
                              step="1"
                              value={type.minYears}
                              onChange={(event) => updateType(index, 'minYears', event.target.value)}
                              aria-label={`Minimum years for type ${letter}`}
                            />
                          </td>
                          <td>
                            <input
                              className="input input-sm"
                              type="number"
                              min="1"
                              step="1"
                              value={type.maxYears}
                              onChange={(event) => updateType(index, 'maxYears', event.target.value)}
                              aria-label={`Maximum years for type ${letter}`}
                            />
                          </td>
                          <td>
                            <input
                              className="input input-sm"
                              type="number"
                              min="1"
                              step="1"
                              value={type.contracts}
                              onChange={(event) => updateType(index, 'contracts', event.target.value)}
                              aria-label={`Number of contracts for type ${letter}`}
                            />
                          </td>
                          <td className="text-right">
                            <button
                              className="btn btn-secondary btn-sm"
                              type="button"
                              onClick={() => setTypes((prev) => prev.filter((_, i) => i !== index))}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="form-actions">
              <button
                className="btn btn-secondary btn-sm"
                type="button"
                onClick={() => setTypes((prev) => [...prev, { ...EMPTY_TYPE }])}
              >
                Add contract type
              </button>
            </div>
          </div>

          <div className="panel-body">
            <h3 className="panel-subsection-title">Free Agent Prices</h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Position</th>
                    <th>Price</th>
                    <th className="text-right">Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {prices.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="empty-cell">No free agent prices configured.</td>
                    </tr>
                  ) : (
                    prices.map((price, index) => (
                      <tr key={`${price.position}-${index}`}>
                        <td>
                          <input
                            className="input input-sm"
                            type="text"
                            value={price.position}
                            onChange={(event) => updatePrice(index, 'position', event.target.value)}
                            aria-label="Free agent position"
                          />
                        </td>
                        <td>
                          <input
                            className="input input-sm"
                            type="number"
                            min="0"
                            step="0.5"
                            value={price.price}
                            onChange={(event) => updatePrice(index, 'price', event.target.value)}
                            aria-label={`Free agent price for ${price.position || 'position'}`}
                          />
                        </td>
                        <td className="text-right">
                          <button
                            className="btn btn-secondary btn-sm"
                            type="button"
                            onClick={() => setPrices((prev) => prev.filter((_, i) => i !== index))}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="form-actions">
              <button
                className="btn btn-secondary btn-sm"
                type="button"
                onClick={() => setPrices((prev) => [...prev, { position: '', price: '1' }])}
              >
                Add position price
              </button>
            </div>
          </div>

          <div className="panel-body form-actions">
            <button className="btn btn-primary" type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving...' : 'Save Keeper Rules'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
