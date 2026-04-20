const initialState = {
  data: null,
  error: null
};

export default function signupReducer(state = initialState, action) {
  switch (action.type) {
    case 'SIGNUP_USER':
      return { ...state, data: action.payload };
    case 'SIGNUP_ADMIN':
      return { ...state, data: action.payload };
    default:
      return state;
  }
}
