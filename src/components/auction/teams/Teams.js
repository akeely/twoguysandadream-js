import React from 'react';
import Team from './Team';

export default function Teams({ teams = [], currentTeam, updateTeam }) {
  return (
    <div className="panel-subsection">
      <div className="panel-subsection-header">
        <h3 className="panel-subsection-title">Teams</h3>
        <p className="muted small-text">Select a team to view roster details.</p>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th className="text-right">Budget</th>
              <th className="text-right">Spots</th>
              <th className="text-right">Max Bid</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team) => (
              <Team key={team.id} team={team} currentTeam={currentTeam} updateTeam={updateTeam} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
