const initialState = {
  data: null,
  error: null
};

export default function userReducer(state = initialState, action) {
  switch (action.type) {
    case 'successful_login':
      return { ...state, data: action.payload };
    default:
      return state;
  }
}
