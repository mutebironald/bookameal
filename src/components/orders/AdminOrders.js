import React from 'react';
import { Modal, ModalBody, ModalHeader } from 'reactstrap';
import instance from '../../actions/instance';
import AppNav from '../AppNav';
import GetCustomerHistory from './GetCustomerHistory';

const ADMIN_LINKS = [
  { href: '/getMeals', label: 'Meals' },
  { href: '/adminMenu', label: 'Menu' },
  { href: '/adminOrders', label: 'Orders' }
];

export class AdminOrders extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      orders: null,
      historyModal: false,
      selectedUserId: null
    };
    this.toggleHistory = this.toggleHistory.bind(this);
  }

  componentDidMount() {
    instance.get('/api/v1/orders')
      .then(res => this.setState({ orders: res.data }))
      .catch(() => {});
  }

  toggleHistory(userId) {
    this.setState(prev => ({
      historyModal: !prev.historyModal,
      selectedUserId: userId !== undefined ? userId : prev.selectedUserId
    }));
  }

  render() {
    const { orders, historyModal } = this.state;
    const list = orders && orders.orders ? orders.orders : [];

    return (
      <div className="page-shell">
        <AppNav links={ADMIN_LINKS} logoutHref="/adminlogin" />

        <div className="page-content">
          <div className="page-header">
            <h3>Orders</h3>
            <span style={{ color: 'var(--gray-400)', fontSize: 14 }}>{list.length} order{list.length !== 1 ? 's' : ''}</span>
          </div>

          {list.length === 0 ? (
            <div className="empty-state"><p>No orders have been placed yet.</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {list.map(order => (
                <div key={order.id} className="order-card">
                  <div className="order-dot" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>Order #{order.id}</div>
                    <div style={{ fontSize: 13, color: 'var(--gray-400)', marginTop: 2 }}>
                      {order.order_time} · Ordered by {order.user}
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--green)', fontSize: 16 }}>
                    UGX {order.price}
                  </div>
                  <button className="btn-outline-green" onClick={() => this.toggleHistory(order.user)}>
                    History
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Modal isOpen={historyModal} toggle={() => this.toggleHistory()}>
          <ModalHeader toggle={() => this.toggleHistory()}>Customer History</ModalHeader>
          <ModalBody>
            <GetCustomerHistory userId={this.state.selectedUserId} />
          </ModalBody>
        </Modal>
      </div>
    );
  }
}

export default AdminOrders;
