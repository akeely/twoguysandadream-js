export const BidState = { AVAILABLE: 'available', NEW: 'new', UPDATED: 'updated', EXPIRING: 'expiring', EXPIRED: 'expired' };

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
  const mergedBids = [];
  for (let i = 0; i < existing.length; i++) {
    const updatedBid = getMatchingBid(existing[i], updated);
    mergedBids.push(updatedBid === null ? { ...existing[i], state: BidState.EXPIRED } : updatedBid);
  }
  for (let i = 0; i < updated.length; i++) {
    const existingBid = existing.find((b) => b.player.id === updated[i].player.id);
    if (!existingBid) mergedBids.push({ ...updated[i], state: BidState.NEW });
  }
  return mergedBids;
};
