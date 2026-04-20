import instance from './instance';

export default function addOrderRequest(data) {
  return dispatch =>
    instance.post('/api/v1/orders', data)
      .then(response => {
        dispatch({ type: 'ADD_ORDER', payload: response.data });
        return { addOrder: true, message: response.data.message };
      })
      .catch(() => ({ addOrder: false, message: 'An order cannot be placed at this time' }));
}
