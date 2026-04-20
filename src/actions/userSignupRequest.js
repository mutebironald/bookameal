import instance from './instance';

export default function userSignupRequest(data) {
  return dispatch =>
    instance.post('/auth/register', data)
      .then(response => {
        dispatch({ type: 'SIGNUP_USER', payload: response.data });
        return { signedUp: true, message: response.data.message || 'You have successfully signed up' };
      })
      .catch(error => {
        console.error('[signup] status:', error.response && error.response.status);
        console.error('[signup] data:',   error.response && error.response.data);
        console.error('[signup] error:',  error.message);
        const message =
          (error.response && error.response.data && error.response.data.message) ||
          (error.response && `Server error ${error.response.status}`) ||
          error.message ||
          'Registration failed. Please try again.';
        return { signedUp: false, message };
      });
}
