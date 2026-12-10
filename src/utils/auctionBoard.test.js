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
});
