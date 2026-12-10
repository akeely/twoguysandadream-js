import PropTypes from 'prop-types';
import React, { Component } from 'react';

export default class CommissionerTools extends Component {
  static propTypes = {
    isCommissioner: PropTypes.bool,
    isPaused: PropTypes.bool,
    updateDraftStatus: PropTypes.func,
  };

  render() {
    const { isCommissioner, isPaused, updateDraftStatus } = this.props;
    if (!isCommissioner) return null;

    const nextStatus = isPaused ? 'open' : 'paused';
    const label = isPaused ? 'Resume Draft' : 'Pause Draft';

    return (
      <div className="commissioner-bar">
        <div>
          <p className="commissioner-title">Commissioner Controls</p>
          <p className="commissioner-subtitle">Pause or resume bidding for the league.</p>
        </div>
        <button className={`btn ${isPaused ? 'btn-primary' : 'btn-secondary'}`} onClick={() => updateDraftStatus(nextStatus)}>
          {label}
        </button>
      </div>
    );
  }
}
