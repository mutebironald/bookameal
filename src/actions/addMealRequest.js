import instance from './instance';

export default function addMealRequest(data) {
  return dispatch =>
    instance.post('/api/v1/meals', data)
      .then(response => {
        dispatch({ type: 'ADD_MEAL', payload: response.data });
        return { addMeal: true, message: 'You have successfully created a meal' };
      })
      .catch(() => ({ addMeal: false, message: 'Invalid meal name or price' }));
}
