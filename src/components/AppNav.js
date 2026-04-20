import React, { Component } from 'react';
import { Collapse, Nav, Navbar, NavbarBrand, NavbarToggler, NavItem, NavLink } from 'reactstrap';

export default class AppNav extends Component {
  constructor(props) {
    super(props);
    this.state = { isOpen: false };
    this.toggle = this.toggle.bind(this);
  }

  toggle() {
    this.setState(prev => ({ isOpen: !prev.isOpen }));
  }

  render() {
    const { links = [], logoutHref = '/login' } = this.props;
    return (
      <Navbar className="app-navbar" dark expand="md">
        <NavbarBrand href="/">
          <span>🍽</span> Book-A-<span>Meal</span>
        </NavbarBrand>
        <NavbarToggler onClick={this.toggle} />
        <Collapse isOpen={this.state.isOpen} navbar>
          <Nav className="ml-auto" navbar>
            {links.map(link => (
              <NavItem key={link.href}>
                <NavLink href={link.href}>{link.label}</NavLink>
              </NavItem>
            ))}
            <NavItem>
              <NavLink href={logoutHref} className="logout">Logout</NavLink>
            </NavItem>
          </Nav>
        </Collapse>
      </Navbar>
    );
  }
}
