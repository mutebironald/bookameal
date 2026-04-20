const initialState = {
  deletedId: null,
  error: null
};

export default function deleteMealReducer(state = initialState, action) {
  switch (action.type) {
    case 'DELETE_MEAL':
      return { ...state, deletedId: action.payload.meal_id };
    default:
      return state;
  }
}
