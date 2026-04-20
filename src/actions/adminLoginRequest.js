import instance from './instance';

const apiMessage = (error, fallback) =>
  error.response && error.response.data && error.response.data.message
    ? error.response.data.message
    : fallback;

export default function adminLoginRequest(data) {
  const { restaurant, ...rest } = data;
  const payload = { ...rest, resturant: restaurant };

  return dispatch =>
    instance.post('/auth/admin/login', payload)
      .then(res => {
        localStorage.setItem('Authorization', res.data.access_token);
        dispatch({ type: 'LOGIN_ADMIN', payload: res.data });
        return { loggedIn: true, message: res.data.message, admin: res.data.admin };
      })
      .catch(error => ({
        loggedIn: false,
        message: apiMessage(error, 'Incorrect credentials.'),
        admin: false
      }));
}
