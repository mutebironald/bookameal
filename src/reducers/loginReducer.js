const initialState = {
  data: null,
  error: null
};

export default function loginReducer(state = initialState, action) {
  switch (action.type) {
    case 'LOGIN_USER':
      return { ...state, data: action.payload };
    default:
      return state;
  }
}
