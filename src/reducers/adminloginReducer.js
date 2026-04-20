const initialState = {
  data: null,
  error: null
};

export default function adminloginReducer(state = initialState, action) {
  switch (action.type) {
    case 'LOGIN_ADMIN':
      return { ...state, data: action.payload };
    default:
      return state;
  }
}
