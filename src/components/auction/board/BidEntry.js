import React, { useState } from 'react';

export default function BidEntry({ bid, bidFunction, leagueId }) {
  const [amount, setAmount] = useState('');
  const currentBid = Number(bid.amount) || 0;
  const minBid = currentBid < 10 ? currentBid + 0.5 : currentBid + 1;
  const stepAmount = currentBid < 10 ? 0.5 : 1;
  const playerId = bid.player.id;

  const submitBid = () => {
    const value = amount === '' ? minBid : Number(amount);
    if (Number.isNaN(value)) return;
    bidFunction(leagueId, playerId, value);
    setAmount('');
  };

  return (
    <div className="bid-entry">
      <input
        aria-label="Bid"
        className="input"
        min={minBid}
        step={stepAmount}
        type="number"
        placeholder={String(minBid)}
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') submitBid(); }}
      />
      <button aria-label="Bid" className="btn btn-primary btn-sm" onClick={submitBid} type="button">
        Bid
      </button>
    </div>
  );
}
