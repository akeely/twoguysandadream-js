import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi, commissionerApi, keeperApi, leagueApi, ownerApi } from '../api';

export const queryKeys = {
  league: (leagueId) => ['league', leagueId],
  auctionBoard: (leagueId) => ['auction-board', leagueId],
  teams: (leagueId) => ['teams', leagueId],
  myTeam: (leagueId) => ['my-team', leagueId],
  owner: () => ['owner', 'me'],
  myLeagues: () => ['owner', 'me', 'leagues'],
  availablePlayers: (leagueId) => ['available-players', leagueId],
  draftResults: (leagueId) => ['draft-results', leagueId],
  commissioner: (leagueId) => ['commissioner', leagueId],
  keeperTeam: (leagueId) => ['keeper-team', leagueId],
  keeperLeague: (leagueId) => ['keeper-league', leagueId],
  keeperSettings: (leagueId) => ['keeper-settings', leagueId],
  adminUsers: () => ['admin', 'users'],
};

export function useLeague(leagueId, options = {}) {
  return useQuery({ queryKey: queryKeys.league(leagueId), queryFn: async () => (await leagueApi.getLeague(leagueId)).data, enabled: !!leagueId, ...options });
}
export function useAuctionBoard(leagueId, options = {}) {
  return useQuery({
    queryKey: queryKeys.auctionBoard(leagueId),
    queryFn: async () => {
      const data = (await leagueApi.getAuctionBoard(leagueId)).data;
      // Guard against HTML login pages and other non-list payloads so the auction page can still render.
      return Array.isArray(data) ? data : [];
    },
    enabled: !!leagueId,
    ...options,
  });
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
export function useMyLeagues(options = {}) {
  return useQuery({ queryKey: queryKeys.myLeagues(), queryFn: async () => (await ownerApi.getMyLeagues()).data, ...options });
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
    mutationFn: ({ playerId, commissioner = false }) => commissioner
      ? leagueApi.postBidNominationAsCommissioner(leagueId, playerId)
      : leagueApi.postBidNomination(leagueId, playerId),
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
export function useCommissionerState(leagueId, options = {}) {
  return useQuery({
    queryKey: queryKeys.commissioner(leagueId),
    queryFn: async () => (await commissionerApi.getState(leagueId)).data,
    enabled: !!leagueId,
    ...options,
  });
}
export function useCommissionerStatusMutation(leagueId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ status }) => commissionerApi.updateStatus(leagueId, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.commissioner(leagueId) });
      qc.invalidateQueries({ queryKey: queryKeys.league(leagueId) });
      qc.invalidateQueries({ queryKey: queryKeys.auctionBoard(leagueId) });
    },
  });
}
export function useCommissionerSettingsMutation(leagueId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settings) => commissionerApi.updateSettings(leagueId, settings),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.commissioner(leagueId) });
      qc.invalidateQueries({ queryKey: queryKeys.league(leagueId) });
    },
  });
}
export function useTeamAddsMutation(leagueId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ teamId, adds }) => commissionerApi.updateTeamAdds(leagueId, teamId, adds),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.commissioner(leagueId) });
      qc.invalidateQueries({ queryKey: queryKeys.teams(leagueId) });
      qc.invalidateQueries({ queryKey: queryKeys.myTeam(leagueId) });
      qc.invalidateQueries({ queryKey: queryKeys.league(leagueId) });
    },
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

export function useKeeperTeam(leagueId, options = {}) {
  return useQuery({
    queryKey: queryKeys.keeperTeam(leagueId),
    queryFn: async () => (await keeperApi.getTeam(leagueId)).data,
    enabled: !!leagueId,
    ...options,
  });
}
export function useLeagueKeepers(leagueId, options = {}) {
  return useQuery({
    queryKey: queryKeys.keeperLeague(leagueId),
    queryFn: async () => (await keeperApi.getLeague(leagueId)).data,
    enabled: !!leagueId,
    ...options,
  });
}
export function useSaveKeeperContractsMutation(leagueId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ contracts, lock }) => keeperApi.saveContracts(leagueId, contracts, lock),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.keeperTeam(leagueId) });
      qc.invalidateQueries({ queryKey: queryKeys.keeperLeague(leagueId) });
    },
  });
}
export function useSaveKeeperTagMutation(leagueId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ playerId, type, lock }) => keeperApi.saveTag(leagueId, playerId, type, lock),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.keeperTeam(leagueId) });
      qc.invalidateQueries({ queryKey: queryKeys.keeperLeague(leagueId) });
    },
  });
}
export function useCommissionerKeeperSettings(leagueId, options = {}) {
  return useQuery({
    queryKey: queryKeys.keeperSettings(leagueId),
    queryFn: async () => (await commissionerApi.getKeeperSettings(leagueId)).data,
    enabled: !!leagueId,
    ...options,
  });
}
export function useUpdateKeeperSettingsMutation(leagueId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settings) => commissionerApi.updateKeeperSettings(leagueId, settings),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.keeperSettings(leagueId) });
      qc.invalidateQueries({ queryKey: queryKeys.keeperTeam(leagueId) });
    },
  });
}
