import React from 'react';

import BidEntry from './BidEntry';
import RemoveBid from './RemoveBid';
import { BidState as State } from '../../../utils/auctionBoard';

export default function BidColumn({ bid, bidFunction, leagueId, removeFunction, hideFunction, unhideFunction, isHidden = false }) {
  if (isHidden) {
    return (
      <div className="bid-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => unhideFunction?.(bid.player.id)} aria-label={`Unhide ${bid.player?.name || 'player'}`}>
          Unhide
        </button>
      </div>
    );
  }

  if (bid.state === State.EXPIRED) {
    return (
      <div className="bid-actions">
        <RemoveBid bid={bid} removeFunction={removeFunction} />
        {hideFunction && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => hideFunction(bid.player.id)} aria-label={`Hide ${bid.player?.name || 'player'}`}>
            Hide
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bid-actions">
      <BidEntry bid={bid} bidFunction={bidFunction} leagueId={leagueId} />
      {hideFunction && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => hideFunction(bid.player.id)} aria-label={`Hide ${bid.player?.name || 'player'}`}>
          Hide
        </button>
      )}
    </div>
  );
}
