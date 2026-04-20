import PropTypes from 'prop-types';
import React from 'react';
import Notifications, { notify } from 'react-notify-toast';
import { connect } from 'react-redux';
import toastr from 'toastr';
import '../../App.css';
import deleteMealRequest from '../../actions/deleteMealRequest';

export class DeleteMeal extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      meal_id: ''
    };
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  componentDidMount() {
    const green = { background: 'green', text: 'white' };
    notify.show('Delete Meal', 'custom', 5000, green);
  }

  onChange(event) {
    this.setState({ [event.target.name]: event.target.value });
  }

  onSubmit(event) {
    event.preventDefault();
    if (!this.state.meal_id.toString().trim()) return;

    this.props.deleteMealRequest(this.state.meal_id).then(response => {
      if (response.deletedMeal) {
        toastr.success(response.message);
      } else {
        toastr.error(response.message);
      }
    });

    this.setState({ meal_id: '' });
  }

  render() {
    return (
      <form onSubmit={this.onSubmit}>
        <Notifications />
        <h4 className="text-muted">Delete Meal</h4>

        <div className="form-group">
          <label className="control-label">Meal ID</label>
          <input
            value={this.state.meal_id}
            onChange={this.onChange}
            type="number"
            name="meal_id"
            className="form-control"
          />
        </div>

        <div className="form-group">
          <button className="btn btn-danger">Delete Meal</button>
        </div>
      </form>
    );
  }
}

DeleteMeal.propTypes = {
  deleteMealRequest: PropTypes.func.isRequired
};

export default connect(null, { deleteMealRequest })(DeleteMeal);
