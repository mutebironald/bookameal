const initialState = {
  orders: [],
  error: null
};

export default function addOrderReducer(state = initialState, action) {
  switch (action.type) {
    case 'ADD_ORDER':
      return { ...state, orders: [...state.orders, action.payload] };
    default:
      return state;
  }
}
