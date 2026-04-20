import { ADD_MEAL, DELETE_MEAL, GET_MEALS } from './types';
import instance from './instance';

export const addMealSuccess = data => ({
  type: ADD_MEAL,
  payload: { id: data.id, name: data.name, price: data.price }
});

export const addMeal = ({ name, price }) => dispatch =>
  instance.post('/api/v1/meals', { name, price })
    .then(response => dispatch(addMealSuccess(response.data)))
    .catch(error => { throw error; });

export const deleteMealSuccess = id => ({
  type: DELETE_MEAL,
  payload: { id }
});

export const deleteMeal = id => dispatch =>
  instance.delete(`/api/v1/meals/${id}`)
    .then(response => dispatch(deleteMealSuccess(response.data)))
    .catch(error => { throw error; });

export const getMeals = meals => ({
  type: GET_MEALS,
  meals
});

export const getAllMeals = () => dispatch =>
  instance.get('/api/v1/meals')
    .then(response => dispatch(getMeals(response.data)))
    .catch(error => { throw error; });
