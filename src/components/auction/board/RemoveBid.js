import React from 'react';

export default function RemoveBid({ bid, removeFunction }) {
  return (
    <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeFunction(bid.player.id)} aria-label="Remove expired bid">
      Remove
    </button>
  );
}
