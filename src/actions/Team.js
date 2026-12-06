import { leagueApi, ownerApi } from '../api';

export const REQUEST_TEAM = 'REQUEST_TEAM';
export const RECEIVE_TEAM = 'RECEIVE_TEAM';
export const ERROR_TEAM = 'ERROR_TEAM';
export const REQUEST_OWNER = 'REQUEST_OWNER';
export const RECEIVE_OWNER = 'RECEIVE_OWNER';
export const ERROR_OWNER = 'ERROR_OWNER';

const requestTeam = () => ({ type: REQUEST_TEAM });
const receiveTeam = (response) => ({ type: RECEIVE_TEAM, activeTeam: response.data });
const errorTeam = (response) => ({ type: ERROR_TEAM, errorResponse: response });
const requestOwner = () => ({ type: REQUEST_OWNER });
const receiveOwner = (response) => ({ type: RECEIVE_OWNER, owner: response.data });
const errorOwner = (response) => ({ type: ERROR_OWNER, errorResponse: response });

export function getTeam(leagueId) {
  return (dispatch) => {
    dispatch(requestTeam());
    leagueApi.getMyTeam(leagueId)
      .then((response) => dispatch(receiveTeam(response)))
      .catch((response) => dispatch(errorTeam(response)));
  };
}

export function getOwner() {
  return (dispatch) => {
    dispatch(requestOwner());
    ownerApi.getMe()
      .then((response) => dispatch(receiveOwner(response)))
      .catch((response) => dispatch(errorOwner(response)));
  };
}
