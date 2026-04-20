import instance from './instance';

export default function getMealsRequest() {
  return dispatch =>
    instance.get('/api/v1/meals')
      .then(response => {
        dispatch({ type: 'GET_MEALS', payload: response.data });
        return { getMeals: true, message: 'Meals loaded' };
      })
      .catch(() => ({ getMeals: false, message: 'Failed to load meals' }));
}
