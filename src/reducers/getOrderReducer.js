const initialState = {
  orders: [],
  error: null
};

export default function getOrderReducer(state = initialState, action) {
  switch (action.type) {
    case 'GET_ORDER':
      return { ...state, orders: action.payload };
    default:
      return state;
  }
}
