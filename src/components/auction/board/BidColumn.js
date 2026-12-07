import React from 'react';

import BidEntry  from './BidEntry';
import RemoveBid from './RemoveBid';

import { BidState as State } from '../../../utils/auctionBoard';

export default class BidColumn extends React.Component {
    render() {

        if (this.props.bid.state === State.EXPIRED) {
            return (
                <RemoveBid
                    bid={this.props.bid}
                    removeFunction={this.props.removeFunction}
                />);
        } else {
            return (
                <BidEntry
                    bid={this.props.bid}
                    bidFunction={this.props.bidFunction}
                    leagueId={this.props.leagueId}
                />
            );
        }
    }
}
