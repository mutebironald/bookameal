const initialState = {
  updatedMeal: null,
  error: null
};

export default function updateMealReducer(state = initialState, action) {
  switch (action.type) {
    case 'UPDATE_MEAL':
      return { ...state, updatedMeal: action.payload };
    default:
      return state;
  }
}
