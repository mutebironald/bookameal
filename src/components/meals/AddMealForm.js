import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import toastr from 'toastr';
import addMealRequest from '../../actions/addMealRequest';

export class AddMealForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { name: '', price: '' };
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  onChange({ target: { name, value } }) {
    this.setState({ [name]: value });
  }

  onSubmit(event) {
    event.preventDefault();
    if (!this.state.name.trim() || !this.state.price.toString().trim()) return;

    this.props.addMealRequest(this.state).then(response => {
      if (response.addMeal) {
        toastr.success(response.message);
        this.setState({ name: '', price: '' });
        if (this.props.onSuccess) this.props.onSuccess();
      } else {
        toastr.warning(response.message);
      }
    });
  }

  render() {
    const { name, price } = this.state;
    return (
      <form onSubmit={this.onSubmit}>
        <div className="form-group">
          <label className="form-label">Meal name</label>
          <input
            value={name}
            onChange={this.onChange}
            type="text"
            name="name"
            className="form-control"
            placeholder="e.g. Grilled Chicken"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Price (UGX)</label>
          <input
            value={price}
            onChange={this.onChange}
            type="number"
            name="price"
            className="form-control"
            placeholder="e.g. 15000"
            required
          />
        </div>

        <button type="submit" className="btn-primary-green">Add meal</button>
      </form>
    );
  }
}

AddMealForm.propTypes = {
  addMealRequest: PropTypes.func.isRequired,
  onSuccess: PropTypes.func
};

export default connect(null, { addMealRequest })(AddMealForm);
