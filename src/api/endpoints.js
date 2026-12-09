import { apiClient, withCsrf } from './client';

export const leagueApi = {
  getLeague: (leagueId) => apiClient.get(`/api/league/${leagueId}/`),
  getAuctionBoard: (leagueId) => apiClient.get(`/api/league/${leagueId}/bid`),
  getTeams: (leagueId) => apiClient.get(`/api/league/${leagueId}/team/`),
  getMyTeam: (leagueId) => apiClient.get(`/api/league/${leagueId}/team/me`),
  getAvailablePlayers: (leagueId) => apiClient.get(`/api/league/${leagueId}/player?available=true`),
  getDraftResults: (leagueId) => apiClient.get(`/api/league/${leagueId}`),
  postBidNomination: (leagueId, playerId) => apiClient.post(`/api/league/${leagueId}/bid`, { playerId }, withCsrf()),
  putBid: (leagueId, playerId, amount) => apiClient.put(`/api/league/${leagueId}/bid/${playerId}`, { amount }, withCsrf()),
  updateDraftStatus: (leagueId, status) => apiClient.put(`/api/league/${leagueId}/draftstatus`, { status }, withCsrf()),
};

export const ownerApi = {
  getMe: () => apiClient.get('/api/owner/me'),
};

export const adminApi = {
  getUsers: () => apiClient.get('/api/admin/user'),
  createLeague: (league) => apiClient.post('/api/admin/league', league, withCsrf()),
};
