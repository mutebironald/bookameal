import React from 'react';
import { Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import instance from '../../actions/instance';
import AppNav from '../AppNav';
import getCurrentDay from '../current';
import CreateOrder from '../orders/CreateOrder';
import GetOrderHistory from '../orders/GetOrderHistory';
import WeekDays from '../Weekdays';

const USER_LINKS = [
  { href: '/userMenu', label: 'Menu' }
];

class UserMenu extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      menu: [],
      today: '',
      orderModal: false,
      historyModal: false,
      selectedMenuId: null
    };
    this.openOrderModal = this.openOrderModal.bind(this);
    this.closeOrderModal = this.closeOrderModal.bind(this);
    this.toggleHistoryModal = this.toggleHistoryModal.bind(this);
  }

  componentDidMount() {
    const today = getCurrentDay();
    this.setState({ today });
    this.getMenus(today.toLowerCase());
  }

  getMenus(day) {
    instance.get(`/api/v1/menu/caterer/${day}`)
      .then(response => {
        const menu = response.data.Menu || [];
        this.setState({ menu, today: day.charAt(0).toUpperCase() + day.slice(1) });
      })
      .catch(() => {});
  }

  openOrderModal(id) {
    this.setState({ orderModal: true, selectedMenuId: id });
  }

  closeOrderModal() {
    this.setState({ orderModal: false, selectedMenuId: null });
  }

  toggleHistoryModal() {
    this.setState(prev => ({ historyModal: !prev.historyModal }));
  }

  render() {
    const { menu, today, orderModal, historyModal, selectedMenuId } = this.state;

    return (
      <div className="page-shell">
        <AppNav links={USER_LINKS} logoutHref="/login" />

        <div className="page-content">
          <div className="page-header">
            <h3>{today}'s Menu</h3>
            <button className="btn-outline-green" onClick={this.toggleHistoryModal}>
              My orders
            </button>
          </div>

          <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
            <div className="day-sidebar">
              <div className="section-label" style={{ padding: '8px 14px 4px' }}>Day</div>
              <WeekDays getMenu={day => this.getMenus(day)} />
            </div>

            <div style={{ flex: 1 }}>
              {menu.length === 0 ? (
                <div className="empty-state">
                  <p>No meals available for {today}. Try another day.</p>
                </div>
              ) : (
                <div className="card-grid">
                  {menu.map(item => (
                    <div key={item.id} className="menu-card">
                      <div className="menu-card-caterer">{item.caterer}</div>
                      <div className="menu-card-name">{item.meals && item.meals.name}</div>
                      <div className="menu-card-price">UGX {item.meals && item.meals.price}</div>
                      <div className="menu-card-day">{today}</div>
                      <div style={{ marginTop: 16 }}>
                        <button className="btn-orange" onClick={() => this.openOrderModal(item.id)}>
                          Order now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <Modal isOpen={orderModal} toggle={this.closeOrderModal}>
          <ModalHeader toggle={this.closeOrderModal}>Confirm Order</ModalHeader>
          <ModalBody>
            <CreateOrder id={selectedMenuId} toggle={this.closeOrderModal} />
          </ModalBody>
          <ModalFooter>
            <button className="btn-outline-green" onClick={this.closeOrderModal}>Cancel</button>
          </ModalFooter>
        </Modal>

        <Modal isOpen={historyModal} toggle={this.toggleHistoryModal}>
          <ModalHeader toggle={this.toggleHistoryModal}>My Order History</ModalHeader>
          <ModalBody>
            <GetOrderHistory />
          </ModalBody>
          <ModalFooter />
        </Modal>
      </div>
    );
  }
}

export default UserMenu;
