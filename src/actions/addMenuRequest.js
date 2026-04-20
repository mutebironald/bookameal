import instance from './instance';

export default function addMenuRequest(data) {
  return dispatch =>
    instance.post('/api/v1/menu', data)
      .then(response => {
        dispatch({ type: 'ADD_MENU', payload: response.data });
        return { addMenu: true, message: 'Menu item added successfully' };
      })
      .catch(() => ({ addMenu: false, message: 'Failed to add menu item' }));
}
