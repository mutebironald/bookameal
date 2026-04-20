import instance from './instance';

export default function updateMealRequest(id, data) {
  return dispatch =>
    instance.put(`/api/v1/meals/${id}`, data)
      .then(response => {
        dispatch({ type: 'UPDATE_MEAL', payload: response.data, id });
        return { updatedMeal: true, message: 'Meal updated successfully' };
      })
      .catch(() => ({ updatedMeal: false, message: 'Invalid name or price' }));
}
