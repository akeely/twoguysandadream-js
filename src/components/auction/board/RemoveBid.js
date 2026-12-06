import React from 'react';

export default class RemoveBid extends React.Component {
  render() {
    return (
      <button type="button" className="btn btn-ghost btn-sm" onClick={this.props.removeFunction} title="Remove expired bid">
        Remove
      </button>
    );
  }
}
