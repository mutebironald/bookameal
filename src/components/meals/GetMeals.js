import React, { Component } from 'react';
import { Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import instance from '../../actions/instance';
import AppNav from '../AppNav';
import AddMealForm from './AddMealForm';
import UpdateMealForm from './UpdateMealForm';

const ADMIN_LINKS = [
  { href: '/getMeals', label: 'Meals' },
  { href: '/adminMenu', label: 'Menu' },
  { href: '/adminOrders', label: 'Orders' }
];

class GetMeals extends Component {
  constructor(props) {
    super(props);
    this.state = {
      meals: [],
      id: null,
      name: '',
      price: '',
      deleteModal: false,
      editModal: false,
      addModal: false
    };
    this.toggleDelete = this.toggleDelete.bind(this);
    this.toggleEdit = this.toggleEdit.bind(this);
    this.toggleAdd = this.toggleAdd.bind(this);
  }

  componentDidMount() {
    this.refreshMeals();
  }

  refreshMeals() {
    instance.get('/api/v1/meals')
      .then(res => this.setState({ meals: res.data.Meals || [] }))
      .catch(() => {});
  }

  toggleDelete(id) {
    this.setState(prev => ({
      deleteModal: !prev.deleteModal,
      id: id !== undefined ? id : prev.id
    }));
  }

  toggleEdit(meal) {
    this.setState(prev => ({
      editModal: !prev.editModal,
      id: meal ? meal.id : prev.id,
      name: meal ? meal.name : prev.name,
      price: meal ? meal.price : prev.price
    }));
  }

  toggleAdd() {
    this.setState(prev => ({ addModal: !prev.addModal }));
  }

  deleteMeal() {
    instance.delete(`/api/v1/meals/${this.state.id}`)
      .then(() => this.refreshMeals())
      .catch(() => {});
    this.setState({ deleteModal: false, id: null });
  }

  render() {
    const { meals, deleteModal, editModal, addModal } = this.state;

    return (
      <div className="page-shell">
        <AppNav links={ADMIN_LINKS} logoutHref="/adminlogin" />

        <div className="page-content">
          <div className="page-header">
            <h3>Meals</h3>
            <button className="btn-primary-green" style={{ width: 'auto', padding: '10px 20px' }} onClick={this.toggleAdd}>
              + Add meal
            </button>
          </div>

          {meals.length === 0 ? (
            <div className="empty-state">
              <p>No meals yet. Add your first meal to get started.</p>
            </div>
          ) : (
            <div className="card-grid">
              {meals.map(meal => (
                <div key={meal.id} className="meal-card">
                  <div className="meal-card-name">{meal.name}</div>
                  <div className="meal-card-price">UGX {meal.price}</div>
                  <div className="meal-card-actions">
                    <button className="btn-success-sm" onClick={() => this.toggleEdit(meal)}>Edit</button>
                    <button className="btn-danger-sm" onClick={() => this.toggleDelete(meal.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Modal isOpen={addModal} toggle={this.toggleAdd}>
          <ModalHeader toggle={this.toggleAdd}>Add Meal</ModalHeader>
          <ModalBody>
            <AddMealForm onSuccess={() => { this.toggleAdd(); this.refreshMeals(); }} />
          </ModalBody>
        </Modal>

        <Modal isOpen={editModal} toggle={() => this.toggleEdit()}>
          <ModalHeader toggle={() => this.toggleEdit()}>Edit Meal</ModalHeader>
          <ModalBody>
            <UpdateMealForm
              id={this.state.id}
              name={this.state.name}
              price={this.state.price}
              onUpdated={() => { this.toggleEdit(); this.refreshMeals(); }}
            />
          </ModalBody>
        </Modal>

        <Modal isOpen={deleteModal} toggle={() => this.toggleDelete()}>
          <ModalHeader toggle={() => this.toggleDelete()}>Confirm Delete</ModalHeader>
          <ModalBody>
            <p style={{ margin: 0 }}>Are you sure you want to delete <strong>{this.state.name}</strong>? This cannot be undone.</p>
          </ModalBody>
          <ModalFooter>
            <button className="btn-danger-sm" style={{ padding: '8px 16px' }} onClick={() => this.deleteMeal()}>
              Yes, delete
            </button>
            <button className="btn-outline-green" onClick={() => this.toggleDelete()}>
              Cancel
            </button>
          </ModalFooter>
        </Modal>
      </div>
    );
  }
}

export default GetMeals;
