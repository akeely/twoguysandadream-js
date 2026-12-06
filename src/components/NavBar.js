import React, { Component } from 'react';
import { Navbar, Nav, NavItem, NavDropdown, MenuItem } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';

export default class NavBar extends Component {
  render() {
    const leagueId = this.props.leagueId;
    const adds = this.props.numAdds;
    const Badge = () => (adds > 0 ? <span className="badge">{adds}</span> : <span />);

    return (
      <Navbar collapseOnSelect>
        <Navbar.Header>
          <Navbar.Brand>
            <a href="#brand">Two Guys and a Dream</a>
          </Navbar.Brand>
          <Navbar.Toggle />
        </Navbar.Header>
        <Navbar.Collapse>
          <Nav>
            <NavItem eventKey={1} componentClass={NavLink} to={`/league/${leagueId}/auction`} href={`/league/${leagueId}/auction`}>
              Auction
            </NavItem>
            <NavItem eventKey={2} componentClass={NavLink} to={`/league/${leagueId}/availableplayers`} href={`/league/${leagueId}/availableplayers`}>
              Add Player <Badge />
            </NavItem>
            <NavItem eventKey={3} componentClass={NavLink} to={`/league/${leagueId}/results`} href={`/league/${leagueId}/results`}>
              Draft Results
            </NavItem>
          </Nav>
          <Nav pullRight>
            <NavDropdown
              eventKey="1"
              id="settings-dropdown"
              title={<span><i className="fa fa-cog fa-2x" /></span>}
            >
              <MenuItem eventKey="1.1" href="/logout">Logout</MenuItem>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Navbar>
    );
  }
}
