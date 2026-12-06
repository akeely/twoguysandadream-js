import { leagueApi } from '../api';

export const REQUEST_LEAGUE = 'REQUEST_LEAGUE';
export const RECEIVE_LEAGUE = 'RECEIVE_LEAGUE';
export const ERROR_LEAGUE = 'ERROR_LEAGUE';

const requestLeague = () => ({ type: REQUEST_LEAGUE });
const receiveLeague = (response) => ({ type: RECEIVE_LEAGUE, league: response.data });
const errorLeague = (response) => ({ type: ERROR_LEAGUE, errorResponse: response });

export function getLeague(leagueId) {
  return (dispatch) => {
    dispatch(requestLeague());
    leagueApi.getLeague(leagueId)
      .then((response) => dispatch(receiveLeague(response)))
      .catch((response) => dispatch(errorLeague(response)));
  };
}

export function updateDraftStatus(leagueId, status) {
  return () => { leagueApi.updateDraftStatus(leagueId, status); };
}
