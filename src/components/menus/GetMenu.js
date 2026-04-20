import React, { Component } from 'react';
import {
  Button,
  Col,
  Collapse,
  Modal,
  ModalBody,
  ModalHeader,
  Nav,
  Navbar,
  NavbarBrand,
  NavbarToggler,
  NavLink
} from 'reactstrap';
import '../../index.css';
import '../../App.css';
import instance from '../../actions/instance';
import CreateMenuPage from './CreateMenuPage';

const selectedStyle = {
  backgroundColor: 'white',
  color: 'slategray'
};

export class GetMenu extends Component {
  constructor(props) {
    super(props);
    this.state = {
      menuMeals: null,
      modal: false,
      isOpen: false
    };
    this.toggle = this.toggle.bind(this);
    this.toggleNav = this.toggleNav.bind(this);
  }

  componentDidMount() {
    instance.get('/api/v1/menu')
      .then(response => this.setState({ menuMeals: response.data }))
      .catch(() => {});
  }

  toggle() {
    this.setState(prev => ({ modal: !prev.modal }));
  }

  toggleNav() {
    this.setState(prev => ({ isOpen: !prev.isOpen }));
  }

  render() {
    const { menuMeals, modal, isOpen } = this.state;

    if (!menuMeals) {
      return <h2>No meals in menu</h2>;
    }

    return (
      <Col>
        <Navbar color="success" light expand="md">
          <NavbarBrand href="/">Book-A-Meal | Home</NavbarBrand>
          <NavbarToggler onClick={this.toggleNav} />
          <Collapse isOpen={isOpen} navbar>
            <Nav className="ml-auto" navbar>
              <NavLink href="/getMeals" activeStyle={selectedStyle}>Meals</NavLink>
              <NavLink href="/getMenu" activeStyle={selectedStyle}>Menu</NavLink>
              <NavLink href="/getOrder" activeStyle={selectedStyle}>Orders</NavLink>
            </Nav>
          </Collapse>
        </Navbar>

        {menuMeals.Menu && menuMeals.Menu.map(menu => (
          <div
            key={menu.id}
            className="card border-success mt-2"
            style={{ width: '32rem', height: '9rem', margin: '10px' }}
          >
            <div className="row text-bold">
              <div className="col-md-9 meal-data text-center">
                <strong>ID:</strong> {menu.id}
              </div>
              <div className="col-md-9 meal-data text-center">
                <strong>Meal:</strong> {menu.name}
              </div>
              <div className="col-md-12 meal-data text-center">
                <strong>Day:</strong> {menu.day}
              </div>
            </div>
          </div>
        ))}

        <Button className="btn btn-success btn-sm" onClick={this.toggle} style={{ width: '4rem', height: '2rem' }}>
          Add
        </Button>

        <Modal isOpen={modal} backdropTransition={{ timeout: 1300 }} toggle={this.toggle}>
          <ModalHeader toggle={this.toggle}>Menu</ModalHeader>
          <ModalBody>
            <CreateMenuPage />
          </ModalBody>
        </Modal>
      </Col>
    );
  }
}

export default GetMenu;
