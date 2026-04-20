const initialState = {
  menus: [],
  error: null
};

export default function addMenuReducer(state = initialState, action) {
  switch (action.type) {
    case 'ADD_MENU':
      return { ...state, menus: [...state.menus, action.payload] };
    default:
      return state;
  }
}
