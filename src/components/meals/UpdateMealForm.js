import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import toastr from 'toastr';
import updateMealRequest from '../../actions/updateMealRequest';

export class UpdateMealForm extends React.Component {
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
    this.props.updateMealRequest(this.props.id, this.state).then(response => {
      if (response.updatedMeal) {
        toastr.success(response.message);
        if (this.props.onUpdated) this.props.onUpdated();
      } else {
        toastr.error(response.message);
      }
    });
    this.setState({ name: '', price: '' });
  }

  render() {
    return (
      <form onSubmit={this.onSubmit}>
        <div className="form-group">
          <label className="form-label">New name</label>
          <input
            onChange={this.onChange}
            type="text"
            name="name"
            className="form-control"
            placeholder={this.props.name || 'Meal name'}
          />
        </div>

        <div className="form-group">
          <label className="form-label">New price (UGX)</label>
          <input
            onChange={this.onChange}
            type="number"
            name="price"
            className="form-control"
            placeholder={this.props.price || 'Price'}
          />
        </div>

        <button type="submit" className="btn-primary-green">Save changes</button>
      </form>
    );
  }
}

UpdateMealForm.propTypes = {
  updateMealRequest: PropTypes.func.isRequired,
  id: PropTypes.number,
  name: PropTypes.string,
  price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onUpdated: PropTypes.func
};

export default connect(null, { updateMealRequest })(UpdateMealForm);
