import React from 'react';
import { Modal, ModalBody, ModalHeader } from 'reactstrap';
import instance from '../../actions/instance';
import AppNav from '../AppNav';
import getCurrentDay from '../current';
import WeekDays from '../Weekdays';
import CreateMenuPage from './CreateMenuPage';

const ADMIN_LINKS = [
  { href: '/getMeals', label: 'Meals' },
  { href: '/adminMenu', label: 'Menu' },
  { href: '/adminOrders', label: 'Orders' }
];

export class AdminMenu extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      menus: [],
      modal: false,
      currentMenu: { day: '', meals: [] }
    };
    this.toggle = this.toggle.bind(this);
    this.getMenus = this.getMenus.bind(this);
  }

  componentDidMount() {
    this.getMenus();
  }

  getMenus() {
    instance.get('/api/v1/menu')
      .then(response => {
        const today = getCurrentDay();
        const menus = response.data.Menu || [];
        const currentMenu = menus.find(m => today.toLowerCase() === m.day) || { day: '', meals: [] };
        this.setState({ menus, currentMenu });
      })
      .catch(() => {});
  }

  getMenu(day) {
    const normalized = day.charAt(0).toUpperCase() + day.slice(1);
    const currentMenu = this.state.menus.find(m => normalized.toLowerCase() === m.day) || { day: '', meals: [] };
    this.setState({ currentMenu });
  }

  toggle() {
    this.setState(prev => ({ modal: !prev.modal }));
  }

  render() {
    const { currentMenu, modal } = this.state;
    const hasMeals = Array.isArray(currentMenu.meals) && currentMenu.meals.length > 0;

    return (
      <div className="page-shell">
        <AppNav links={ADMIN_LINKS} logoutHref="/adminlogin" />

        <div className="page-content">
          <div className="page-header">
            <h3>Today's Menu</h3>
            <button className="btn-primary-green" style={{ width: 'auto', padding: '10px 20px' }} onClick={this.toggle}>
              + Add to menu
            </button>
          </div>

          <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
            <div className="day-sidebar">
              <div className="section-label" style={{ padding: '8px 14px 4px' }}>Day</div>
              <WeekDays getMenu={day => this.getMenu(day)} />
            </div>

            <div style={{ flex: 1 }}>
              {!hasMeals ? (
                <div className="empty-state">
                  <p>No meals in the menu for {currentMenu.day || 'today'}.</p>
                </div>
              ) : (
                <div className="card-grid">
                  {currentMenu.meals.map(meal => (
                    <div key={meal.id} className="meal-card">
                      <div className="meal-card-name">{meal.name}</div>
                      <div className="meal-card-price">UGX {meal.price}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <Modal isOpen={modal} toggle={this.toggle}>
          <ModalHeader toggle={this.toggle}>Add to Menu</ModalHeader>
          <ModalBody>
            <CreateMenuPage />
          </ModalBody>
        </Modal>
      </div>
    );
  }
}

export default AdminMenu;
