const initialState = {
  meals: [],
  error: null
};

export default function addMealReducer(state = initialState, action) {
  switch (action.type) {
    case 'ADD_MEAL':
      return { ...state, meals: [...state.meals, action.payload] };
    default:
      return state;
  }
}
