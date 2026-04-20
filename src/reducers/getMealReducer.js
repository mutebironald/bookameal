const initialState = {
  meals: [],
  error: null
};

export default function getMealReducer(state = initialState, action) {
  switch (action.type) {
    case 'GET_MEALS':
      return { ...state, meals: action.payload };
    default:
      return state;
  }
}
