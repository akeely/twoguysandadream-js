import { apiClient, withCsrf } from './client';

export const leagueApi = {
  getLeague: (leagueId) => apiClient.get(`/api/league/${leagueId}/`),
  getAuctionBoard: (leagueId) => apiClient.get(`/api/league/${leagueId}/bid`),
  getTeams: (leagueId) => apiClient.get(`/api/league/${leagueId}/team/`),
  getMyTeam: (leagueId) => apiClient.get(`/api/league/${leagueId}/team/me`),
  getAvailablePlayers: (leagueId) => apiClient.get(`/api/league/${leagueId}/player?available=true`),
  getDraftResults: (leagueId) => apiClient.get(`/api/league/${leagueId}`),
  postBidNomination: (leagueId, playerId) => apiClient.post(`/api/league/${leagueId}/bid`, { playerId }, withCsrf()),
  postBidNominationAsCommissioner: (leagueId, playerId) => apiClient.post(`/api/league/${leagueId}/bid?commissioner=true`, { playerId }, withCsrf()),
  putBid: (leagueId, playerId, amount) => apiClient.put(`/api/league/${leagueId}/bid/${playerId}`, { amount }, withCsrf()),
  updateDraftStatus: (leagueId, status) => apiClient.put(`/api/league/${leagueId}/draftstatus`, { status }, withCsrf()),
};

export const commissionerApi = {
  getState: (leagueId) => apiClient.get(`/api/league/${leagueId}/commissioner`),
  updateStatus: (leagueId, status) => apiClient.put(`/api/league/${leagueId}/commissioner/status`, { status }, withCsrf()),
  updateSettings: (leagueId, settings) => apiClient.put(`/api/league/${leagueId}/commissioner/settings`, settings, withCsrf()),
  getKeeperSettings: (leagueId) => apiClient.get(`/api/league/${leagueId}/commissioner/keepers`),
  updateKeeperSettings: (leagueId, settings) => apiClient.put(`/api/league/${leagueId}/commissioner/keepers`, settings, withCsrf()),
  updateTeamAdds: (leagueId, teamId, adds) => apiClient.put(`/api/league/${leagueId}/commissioner/teams/${teamId}/adds`, { adds }, withCsrf()),
};

export const keeperApi = {
  getTeam: (leagueId) => apiClient.get(`/api/league/${leagueId}/keeper`),
  getLeague: (leagueId) => apiClient.get(`/api/league/${leagueId}/keeper/league`),
  saveContracts: (leagueId, contracts, lock) => apiClient.put(`/api/league/${leagueId}/keeper/contracts`, { contracts, lock }, withCsrf()),
  saveTag: (leagueId, playerId, type, lock) => apiClient.put(`/api/league/${leagueId}/keeper/tag`, { playerId, type, lock }, withCsrf()),
};

export const ownerApi = {
  getMe: () => apiClient.get('/api/owner/me'),
  getMyLeagues: () => apiClient.get('/api/owner/me/leagues'),
};

export const adminApi = {
  getUsers: () => apiClient.get('/api/admin/user'),
  createLeague: (league) => apiClient.post('/api/admin/league', league, withCsrf()),
};
