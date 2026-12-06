import { leagueApi } from '../api';

export const REQUEST_AUCTION_BOARD = 'REQUEST_AUCTION_BOARD';
export const RECEIVE_AUCTION_BOARD = 'RECEIVE_AUCTION_BOARD';
export const ERROR_AUCTION_BOARD = 'ERROR_AUCTION_BOARD';
export const ATTEMPT_BID = 'ATTEMPT_BID';
export const ACCEPT_BID = 'ACCEPT_BID';
export const FAILED_BID = 'FAILED_BID';
export const REMOVE_BID = 'REMOVE_BID';

const requestAuctionBoard = () => ({ type: REQUEST_AUCTION_BOARD });
const receiveAuctionBoard = (response) => ({ type: RECEIVE_AUCTION_BOARD, auctionPlayers: response.data });
const errorAuctionBoard = (response) => ({ type: ERROR_AUCTION_BOARD, errorResponse: response });
const acceptBid = (response) => ({ type: ACCEPT_BID, updatedBid: response });
const failedBid = (response) => ({ type: FAILED_BID, errorResponse: response });
const attemptBid = (playerId) => ({ type: ATTEMPT_BID, playerId });

export const removeBid = (playerId) => ({ type: REMOVE_BID, playerId });

export function getAuctionBoard(leagueId) {
  return (dispatch) => {
    dispatch(requestAuctionBoard());
    leagueApi.getAuctionBoard(leagueId)
      .then((response) => dispatch(receiveAuctionBoard(response)))
      .catch((response) => dispatch(errorAuctionBoard(response)));
  };
}

export function putBid(leagueId, playerId, amount) {
  return (dispatch) => {
    dispatch(attemptBid(playerId));
    leagueApi.putBid(leagueId, playerId, amount)
      .then((response) => dispatch(acceptBid(response)))
      .catch((response) => dispatch(failedBid(response)));
  };
}
