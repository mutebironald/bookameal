const initialState = {
  menus: [],
  error: null
};

export default function getMenuReducer(state = initialState, action) {
  switch (action.type) {
    case 'GET_MENU':
      return { ...state, menus: action.payload };
    default:
      return state;
  }
}
