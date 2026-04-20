import instance from './instance';

const apiMessage = (error, fallback) =>
  error.response && error.response.data && error.response.data.message
    ? error.response.data.message
    : fallback;

export default function adminSignupRequest(data) {
  const { restaurant, ...rest } = data;
  const payload = { ...rest, resturant: restaurant };

  return dispatch =>
    instance.post('/auth/admin/register', payload)
      .then(response => {
        dispatch({ type: 'SIGNUP_ADMIN', payload: response.data });
        return { signedUp: true, message: response.data.message || 'Restaurant registered successfully' };
      })
      .catch(error => ({
        signedUp: false,
        message: apiMessage(error, 'Registration failed. Please check your details.')
      }));
}
