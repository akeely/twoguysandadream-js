import { leagueApi } from '../api';

export const REQUEST_WON = 'REQUEST_WON';
export const RECEIVE_WON = 'RECEIVE_WON';
export const ERROR_WON = 'ERROR_WON';

const requestPlayersWon = () => ({ type: REQUEST_WON });
const receivePlayersWon = (response) => ({ type: RECEIVE_WON, leagueData: response.data });
const errorPlayersWon = (response) => ({ type: ERROR_WON, errorResponse: response });

export function getPlayersWon(leagueId) {
  return (dispatch) => {
    dispatch(requestPlayersWon());
    leagueApi.getDraftResults(leagueId)
      .then((response) => dispatch(receivePlayersWon(response)))
      .catch((response) => dispatch(errorPlayersWon(response)));
  };
}
