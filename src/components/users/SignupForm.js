import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import toastr from 'toastr';
import userSignupRequest from '../../actions/userSignupRequest';

export class SignupForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { username: '', email: '', password: '' };
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  onChange({ target: { name, value } }) {
    this.setState({ [name]: value });
  }

  onSubmit(event) {
    event.preventDefault();
    this.props.userSignupRequest(this.state).then(response => {
      if (response.signedUp) {
        toastr.success(response.message);
        this.props.history.push('/login');
      } else {
        toastr.error(response.message);
      }
    });
  }

  render() {
    const { username, email, password } = this.state;
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand">
            <div className="brand-icon">🍽</div>
            <p className="brand-name">Book-A-Meal</p>
          </div>

          <h2>Create account</h2>
          <p className="auth-subtitle">Start ordering great meals today</p>

          <form onSubmit={this.onSubmit}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                value={username}
                onChange={this.onChange}
                type="text"
                name="username"
                className="form-control"
                placeholder="Your username"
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
              Create account
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <a href="/login">Sign in</a>
          </p>
          <p className="auth-footer">
            Are you a caterer? <a href="/adminregister">Register restaurant</a>
          </p>
        </div>
      </div>
    );
  }
}

SignupForm.propTypes = {
  userSignupRequest: PropTypes.func.isRequired
};

export default connect(null, { userSignupRequest })(SignupForm);
