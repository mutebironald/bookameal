import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import toastr from 'toastr';
import adminSignupRequest from '../../actions/adminSignupRequest';

export class AdminSignupForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { email: '', password: '', restaurant: '' };
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  onChange({ target: { name, value } }) {
    this.setState({ [name]: value });
  }

  onSubmit(event) {
    event.preventDefault();
    this.props.adminSignupRequest(this.state).then(response => {
      if (response.signedUp) {
        toastr.success(response.message);
        this.props.history.push('/adminlogin');
      } else {
        toastr.error(response.message);
      }
    });
  }

  render() {
    const { email, password, restaurant } = this.state;
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand">
            <div className="brand-icon">🍴</div>
            <p className="brand-name">Book-A-Meal</p>
          </div>

          <h2>Register restaurant</h2>
          <p className="auth-subtitle">Start offering your meals on Book-A-Meal</p>

          <form onSubmit={this.onSubmit}>
            <div className="form-group">
              <label className="form-label">Restaurant name</label>
              <input
                value={restaurant}
                onChange={this.onChange}
                type="text"
                name="restaurant"
                className="form-control"
                placeholder="e.g. Mama's Kitchen"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                value={email}
                onChange={this.onChange}
                type="email"
                name="email"
                className="form-control"
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                value={password}
                onChange={this.onChange}
                type="password"
                name="password"
                className="form-control"
                placeholder="Min. 6 characters"
                minLength="6"
                required
              />
            </div>

            <button type="submit" className="btn-primary-green">
              Register restaurant
            </button>
          </form>

          <p className="auth-footer">
            Already registered? <a href="/adminlogin">Sign in</a>
          </p>
          <p className="auth-footer">
            Customer? <a href="/signup">Create customer account</a>
          </p>
        </div>
      </div>
    );
  }
}

AdminSignupForm.propTypes = {
  adminSignupRequest: PropTypes.func.isRequired
};

export default connect(null, { adminSignupRequest })(AdminSignupForm);
