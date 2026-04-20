import instance from './instance';

export default function getOrderHistoryRequest() {
  return dispatch =>
    instance.get('/api/v1/orders/users')
      .then(response => {
        dispatch({ type: 'GET_ORDER', payload: response.data });
        return { getOrder: true, data: response.data };
      })
      .catch(() => ({ getOrder: false, message: 'Failed to load order history' }));
}
