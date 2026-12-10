import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi, leagueApi, ownerApi } from '../api';

export const queryKeys = {
  league: (leagueId) => ['league', leagueId],
  auctionBoard: (leagueId) => ['auction-board', leagueId],
  teams: (leagueId) => ['teams', leagueId],
  myTeam: (leagueId) => ['my-team', leagueId],
  owner: () => ['owner', 'me'],
  availablePlayers: (leagueId) => ['available-players', leagueId],
  draftResults: (leagueId) => ['draft-results', leagueId],
  adminUsers: () => ['admin', 'users'],
};

export function useLeague(leagueId, options = {}) {
  return useQuery({ queryKey: queryKeys.league(leagueId), queryFn: async () => (await leagueApi.getLeague(leagueId)).data, enabled: !!leagueId, ...options });
}
export function useAuctionBoard(leagueId, options = {}) {
  return useQuery({ queryKey: queryKeys.auctionBoard(leagueId), queryFn: async () => (await leagueApi.getAuctionBoard(leagueId)).data, enabled: !!leagueId, ...options });
}
export function useTeams(leagueId, options = {}) {
  return useQuery({ queryKey: queryKeys.teams(leagueId), queryFn: async () => [...(await leagueApi.getTeams(leagueId)).data].sort((a,b)=>a.name.localeCompare(b.name)), enabled: !!leagueId, ...options });
}
export function useMyTeam(leagueId, options = {}) {
  return useQuery({ queryKey: queryKeys.myTeam(leagueId), queryFn: async () => (await leagueApi.getMyTeam(leagueId)).data, enabled: !!leagueId, ...options });
}
export function useOwner(options = {}) {
  return useQuery({ queryKey: queryKeys.owner(), queryFn: async () => (await ownerApi.getMe()).data, ...options });
}
export function useAvailablePlayers(leagueId, options = {}) {
  return useQuery({ queryKey: queryKeys.availablePlayers(leagueId), queryFn: async () => (await leagueApi.getAvailablePlayers(leagueId)).data, enabled: !!leagueId, ...options });
}
export function useDraftResults(leagueId, options = {}) {
  return useQuery({ queryKey: queryKeys.draftResults(leagueId), queryFn: async () => (await leagueApi.getDraftResults(leagueId)).data, enabled: !!leagueId, ...options });
}
export function useBidMutation(leagueId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ playerId, amount }) => leagueApi.putBid(leagueId, playerId, amount),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.auctionBoard(leagueId) }); qc.invalidateQueries({ queryKey: queryKeys.teams(leagueId) }); },
  });
}
export function useNominatePlayerMutation(leagueId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ playerId }) => leagueApi.postBidNomination(leagueId, playerId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.availablePlayers(leagueId) }); qc.invalidateQueries({ queryKey: queryKeys.auctionBoard(leagueId) }); qc.invalidateQueries({ queryKey: queryKeys.myTeam(leagueId) }); },
  });
}
export function useDraftStatusMutation(leagueId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ status }) => leagueApi.updateDraftStatus(leagueId, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.league(leagueId) }); },
  });
}
export function useAdminUsers(options = {}) {
  return useQuery({ queryKey: queryKeys.adminUsers(), queryFn: async () => (await adminApi.getUsers()).data, ...options });
}
export function useCreateLeagueMutation() {
  return useMutation({
    mutationFn: (league) => adminApi.createLeague(league),
  });
}
