import React from 'react';
import {
  Button,
  Card,
  CardText,
  CardTitle,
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
import instance from '../../actions/instance';
import CreateOrder from './CreateOrder';

const selectedStyle = {
  backgroundColor: 'white',
  color: 'slategray'
};

class GetOrders extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      orders: null,
      isOpen: false,
      modal: false
    };
    this.toggleNav = this.toggleNav.bind(this);
    this.toggleModal = this.toggleModal.bind(this);
  }

  componentDidMount() {
    instance.get('/api/v1/orders')
      .then(response => this.setState({ orders: response.data }))
      .catch(() => {});
  }

  toggleNav() {
    this.setState(prev => ({ isOpen: !prev.isOpen }));
  }

  toggleModal() {
    this.setState(prev => ({ modal: !prev.modal }));
  }

  render() {
    const { orders, isOpen, modal } = this.state;

    return (
      <div>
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

        {!orders ? (
          <h2>No orders yet</h2>
        ) : (
          orders.orders && orders.orders.map(order => (
            <div key={order.id}>
              <Card body outline color="success" style={{ width: '32rem', height: '12rem', margin: '10px' }}>
                <CardTitle className="text-center">Order</CardTitle>
                <CardText className="text-center"><strong>ID:</strong> {order.id}</CardText>
                <CardText className="text-center"><strong>Time:</strong> {order.order_time}</CardText>
              </Card>

              <Button className="btn btn-success btn-sm" onClick={this.toggleModal} style={{ width: '4rem', height: '2rem' }}>
                Add
              </Button>

              <Modal isOpen={modal} backdropTransition={{ timeout: 1300 }} toggle={this.toggleModal}>
                <ModalHeader toggle={this.toggleModal}>Create Order</ModalHeader>
                <ModalBody>
                  <CreateOrder />
                </ModalBody>
              </Modal>
            </div>
          ))
        )}
      </div>
    );
  }
}

export default GetOrders;
