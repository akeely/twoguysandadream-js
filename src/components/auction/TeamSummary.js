import React, { useEffect, useMemo, useState } from 'react';
import { useTeams } from '../../hooks/useLeagueData';
import Rosters from './teams/Rosters';
import Teams from './teams/Teams';

export default function TeamSummary({ leagueId, activeTeamId }) {
  const { data: teams = [] } = useTeams(leagueId, { refetchInterval: 2000 });
  const sortedTeams = useMemo(() => [...teams].sort((a, b) => a.name.localeCompare(b.name)), [teams]);
  const [currentTeam, setCurrentTeam] = useState(activeTeamId || null);

  useEffect(() => {
    if (!currentTeam && (activeTeamId || sortedTeams[0]?.id)) setCurrentTeam(activeTeamId || sortedTeams[0].id);
  }, [activeTeamId, currentTeam, sortedTeams]);

  return (
    <div className="team-summary-grid">
      <div><Teams currentTeam={currentTeam} teams={sortedTeams} updateTeam={setCurrentTeam} /></div>
      <div><Rosters currentTeam={currentTeam} teams={sortedTeams} /></div>
    </div>
  );
}
