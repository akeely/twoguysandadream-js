import React from 'react';
import Team from './Team';

export default function Teams({ teams = [], currentTeam, updateTeam }) {
  return (
    <div className="panel-subsection">
      <div className="table-wrap">
        <table className="data-table data-table-compact">
          <thead>
            <tr>
              <th>Team</th>
              <th className="text-right">Budget</th>
              <th className="text-right">Max Bid</th>
              <th className="text-right">Spots</th>
              <th className="text-right">Adds</th>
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
