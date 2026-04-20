import instance from './instance';

export default function deleteMealRequest(meal_id) {
  return dispatch =>
    instance.delete(`/api/v1/meals/${meal_id}`)
      .then(response => {
        dispatch({ type: 'DELETE_MEAL', payload: { meal_id } });
        return { deletedMeal: true, message: response.data.message };
      })
      .catch(() => ({ deletedMeal: false, message: 'The meal specified was not found' }));
}
