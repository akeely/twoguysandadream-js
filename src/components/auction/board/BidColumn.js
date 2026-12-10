import React from 'react';

import BidEntry from './BidEntry';
import RemoveBid from './RemoveBid';
import { BidState as State } from '../../../utils/auctionBoard';

export default function BidColumn({ bid, bidFunction, leagueId, removeFunction }) {
  if (bid.state === State.EXPIRED) {
    return <RemoveBid bid={bid} removeFunction={removeFunction} />;
  }
  return <BidEntry bid={bid} bidFunction={bidFunction} leagueId={leagueId} />;
}
