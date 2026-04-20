import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import toastr from 'toastr';
import userLoginRequest from '../../actions/userLoginRequest';

export class LoginForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { email: '', password: '' };
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  onChange({ target: { name, value } }) {
    this.setState({ [name]: value });
  }

  onSubmit(event) {
    event.preventDefault();
    this.props.userLoginRequest(this.state).then(response => {
      if (response.loggedIn) {
        toastr.success(response.message || 'Welcome back!');
        this.props.history.push(response.admin === 'True' ? '/getMeals' : '/userMenu');
      } else {
        toastr.error(response.message);
      }
    });
  }

  render() {
    const { email, password } = this.state;
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand">
            <div className="brand-icon">🍽</div>
            <p className="brand-name">Book-A-Meal</p>
          </div>

          <h2>Welcome back</h2>
          <p className="auth-subtitle">Sign in to your account</p>

          <form onSubmit={this.onSubmit}>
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
            Don't have an account? <a href="/signup">Create one</a>
          </p>
          <p className="auth-footer">
            Caterer login? <a href="/adminlogin">Sign in here</a>
          </p>
        </div>
      </div>
    );
  }
}

LoginForm.propTypes = {
  userLoginRequest: PropTypes.func.isRequired
};

const mapStateToProps = state => ({
  loginData: state.authData.data
});

export default connect(mapStateToProps, { userLoginRequest })(LoginForm);
