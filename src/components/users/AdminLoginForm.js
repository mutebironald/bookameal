import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import toastr from 'toastr';
import adminLoginRequest from '../../actions/adminLoginRequest';

export class AdminLoginForm extends React.Component {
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
    this.props.adminLoginRequest(this.state).then(response => {
      if (response.loggedIn) {
        toastr.success(response.message || 'Welcome back!');
        this.props.history.push('/getMeals');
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

          <h2>Caterer login</h2>
          <p className="auth-subtitle">Manage your restaurant's menu & orders</p>

          <form onSubmit={this.onSubmit}>
            <div className="form-group">
              <label className="form-label">Restaurant name</label>
              <input
                value={restaurant}
                onChange={this.onChange}
                type="text"
                name="restaurant"
                className="form-control"
                placeholder="Your restaurant"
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
                placeholder="Your password"
                minLength="6"
                required
              />
            </div>

            <button type="submit" className="btn-primary-green">
              Sign in
            </button>
          </form>

          <p className="auth-footer">
            New caterer? <a href="/adminregister">Register your restaurant</a>
          </p>
          <p className="auth-footer">
            Customer? <a href="/login">Sign in here</a>
          </p>
        </div>
      </div>
    );
  }
}

AdminLoginForm.propTypes = {
  adminLoginRequest: PropTypes.func.isRequired
};

const mapStateToProps = state => ({
  loginData: state.adminData.data
});

export default connect(mapStateToProps, { adminLoginRequest })(AdminLoginForm);
