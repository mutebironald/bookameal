import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import toastr from 'toastr';
import addMenuRequest from '../../actions/addMenuRequest';

export class CreateMenu extends React.Component {
  constructor(props) {
    super(props);
    this.state = { meal_id: '', day: '' };
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  onChange({ target: { name, value } }) {
    this.setState({ [name]: value });
  }

  onSubmit(event) {
    event.preventDefault();
    if (!this.state.meal_id.toString().trim()) return;

    this.props.addMenuRequest(this.state).then(response => {
      if (response && response.addMenu) {
        toastr.success(response.message);
        this.setState({ meal_id: '', day: '' });
      }
    });
  }

  render() {
    const { meal_id, day } = this.state;
    return (
      <form onSubmit={this.onSubmit}>
        <div className="form-group">
          <label className="form-label">Meal ID</label>
          <input
            value={meal_id}
            onChange={this.onChange}
            type="number"
            name="meal_id"
            className="form-control"
            placeholder="Enter meal ID"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Day</label>
          <input
            value={day}
            onChange={this.onChange}
            type="text"
            name="day"
            className="form-control"
            placeholder="e.g. monday"
            required
          />
        </div>

        <button type="submit" className="btn-primary-green">Add to menu</button>
      </form>
    );
  }
}

CreateMenu.propTypes = {
  addMenuRequest: PropTypes.func.isRequired
};

export default connect(null, { addMenuRequest })(CreateMenu);
