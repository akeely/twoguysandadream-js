import { leagueApi } from '../api';

export const REQUEST_AVAILABLE = 'REQUEST_AVAILABLE';
export const RECEIVE_AVAILABLE = 'RECEIVE_AVAILABLE';
export const ERROR_AVAILABLE = 'ERROR_AVAILABLE';
export const ATTEMPT_ADD = 'ATTEMPT_BID';
export const ACCEPT_ADD = 'ACCEPT_ADD';
export const FAILED_ADD = 'FAILED_ADD';
export const CLEAR_ALERTS = 'CLEAR_ALERTS';

const requestAvailablePlayers = () => ({ type: REQUEST_AVAILABLE });
const receiveAvailablePlayers = (response) => ({ type: RECEIVE_AVAILABLE, availablePlayers: response.data });
const errorAvailablePlayers = (response) => ({ type: ERROR_AVAILABLE, errorResponse: response });
const acceptAdd = (playerId, playerName) => ({ type: ACCEPT_ADD, playerId, playerName });
const failedAdd = (response, playerName) => ({ type: FAILED_ADD, errorResponse: response, playerName });
const attemptAdd = (playerId) => ({ type: ATTEMPT_ADD, playerId });

export function getAvailablePlayers(leagueId) {
  return (dispatch) => {
    dispatch(requestAvailablePlayers());
    leagueApi.getAvailablePlayers(leagueId)
      .then((response) => dispatch(receiveAvailablePlayers(response)))
      .catch((response) => dispatch(errorAvailablePlayers(response)));
  };
}

export function addPlayer(leagueId, playerId, playerName) {
  return (dispatch) => {
    dispatch(attemptAdd(playerId));
    leagueApi.postBidNomination(leagueId, playerId)
      .then(() => dispatch(acceptAdd(playerId, playerName)))
      .catch((response) => dispatch(failedAdd(response, playerName)));
  };
}

export function clearAlerts() { return { type: CLEAR_ALERTS }; }
