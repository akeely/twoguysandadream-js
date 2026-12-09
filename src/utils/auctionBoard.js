export const BidState = { AVAILABLE: 'available', NEW: 'new', UPDATED: 'updated', EXPIRING: 'expiring', EXPIRED: 'expired' };

const isPlayer = (player) => player !== null && typeof player === 'object';

/**
 * A bid is only usable by the board when it has a player with an id. API responses can be an error page or an
 * incomplete payload when a session expires, so anything else is ignored rather than crashing the auction page.
 */
export const isAuctionBid = (bid) =>
  bid !== null &&
  typeof bid === 'object' &&
  isPlayer(bid.player) &&
  bid.player.id !== undefined &&
  bid.player.id !== null;

const toBidList = (bids) => (Array.isArray(bids) ? bids.filter(isAuctionBid) : []);

const getMatchingBid = (existing, bids) => {
  const playerId = existing.player.id;
  const existingBid = existing.amount;
  for (let i = 0; i < bids.length; i++) {
    if (bids[i].player.id === playerId) {
      return { ...bids[i], state: bids[i].amount !== existingBid ? BidState.UPDATED : BidState.AVAILABLE };
    }
  }
  return null;
};

export const mergeAuctionBoard = (existing, updated) => {
  const currentBids = toBidList(existing);
  const updatedBids = toBidList(updated);
  const mergedBids = [];

  for (let i = 0; i < currentBids.length; i++) {
    const updatedBid = getMatchingBid(currentBids[i], updatedBids);
    mergedBids.push(updatedBid === null ? { ...currentBids[i], state: BidState.EXPIRED } : updatedBid);
  }
  for (let i = 0; i < updatedBids.length; i++) {
    const existingBid = currentBids.find((b) => b.player.id === updatedBids[i].player.id);
    if (!existingBid) mergedBids.push({ ...updatedBids[i], state: BidState.NEW });
  }
  return mergedBids;
};
