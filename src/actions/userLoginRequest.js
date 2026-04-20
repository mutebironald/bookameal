import instance from './instance';

const apiMessage = (error, fallback) =>
  error.response && error.response.data && error.response.data.message
    ? error.response.data.message
    : fallback;

export default function userLoginRequest(data) {
  return dispatch =>
    instance.post('/auth/login', data)
      .then(res => {
        localStorage.setItem('Authorization', res.data.access_token);
        dispatch({ type: 'LOGIN_USER', payload: res.data });
        return { loggedIn: true, message: res.data.message, admin: res.data.admin };
      })
      .catch(error => ({
        loggedIn: false,
        message: apiMessage(error, 'Incorrect email or password.'),
        admin: false
      }));
}
