import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import toastr from 'toastr';
import addOrderRequest from '../../actions/addOrderRequest';

export class CreateOrder extends React.Component {
  constructor(props) {
    super(props);
    this.state = { menu_id: this.props.id || '' };
    this.onSubmit = this.onSubmit.bind(this);
  }

  onSubmit(event) {
    event.preventDefault();
    this.props.addOrderRequest({ menu_id: this.state.menu_id }).then(response => {
      if (response.addOrder) {
        toastr.success(response.message || 'Order placed!');
        if (this.props.toggle) this.props.toggle();
      } else {
        toastr.error(response.message);
      }
    });
  }

  render() {
    return (
      <form onSubmit={this.onSubmit}>
        <p style={{ marginBottom: 20, color: 'var(--gray-600)' }}>
          You're about to order menu item <strong>#{this.state.menu_id}</strong>. Confirm below.
        </p>
        <button type="submit" className="btn-orange" style={{ width: '100%' }}>
          Confirm order
        </button>
      </form>
    );
  }
}

CreateOrder.propTypes = {
  addOrderRequest: PropTypes.func.isRequired,
  id: PropTypes.number,
  toggle: PropTypes.func
};

export default connect(null, { addOrderRequest })(CreateOrder);
