import { describe, expect, it } from 'vitest';
import { mergeAuctionBoard, BidState } from './auctionBoard';

describe('mergeAuctionBoard', () => {
  it('marks missing existing bids as expired and new bids as new', () => {
    const existing = [{ player: { id: 1 }, amount: 5, team: 'A' }];
    const updated = [{ player: { id: 2 }, amount: 1, team: 'B' }];
    const merged = mergeAuctionBoard(existing, updated);
    expect(merged.find((b) => b.player.id === 1).state).toBe(BidState.EXPIRED);
    expect(merged.find((b) => b.player.id === 2).state).toBe(BidState.NEW);
  });

  it('marks changed bids as updated and unchanged as available', () => {
    const existing = [
      { player: { id: 1 }, amount: 5 },
      { player: { id: 2 }, amount: 3 },
    ];
    const updated = [
      { player: { id: 1 }, amount: 6 },
      { player: { id: 2 }, amount: 3 },
    ];
    const merged = mergeAuctionBoard(existing, updated);
    expect(merged.find((b) => b.player.id === 1).state).toBe(BidState.UPDATED);
    expect(merged.find((b) => b.player.id === 2).state).toBe(BidState.AVAILABLE);
  });

  it('ignores responses that are not a list of bids', () => {
    expect(mergeAuctionBoard(undefined, undefined)).toEqual([]);
    expect(mergeAuctionBoard(null, null)).toEqual([]);
    expect(mergeAuctionBoard([], '<html>login</html>')).toEqual([]);
    expect(mergeAuctionBoard([], { message: 'error' })).toEqual([]);
  });

  it('ignores bids without a player instead of crashing', () => {
    const existing = [{ player: { id: 1 }, amount: 5 }];
    const updated = [null, undefined, {}, { player: null }, { player: {} }, { player: { id: 2 }, amount: 3 }];

    const merged = mergeAuctionBoard(existing, updated);

    expect(merged).toHaveLength(2);
    expect(merged.find((b) => b.player.id === 1).state).toBe(BidState.EXPIRED);
    expect(merged.find((b) => b.player.id === 2).state).toBe(BidState.NEW);
  });
});
