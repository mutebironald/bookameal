import { combineReducers } from 'redux';
import user_reducer from './user_reducer';
import signUpReducer from './signUpReducer';
import loginReducer from './loginReducer';
import adminloginReducer from './adminloginReducer';
import addMealReducer from './addMealReducer';
import updateMealReducer from './updateMealReducer';
import deleteMealReducer from './deleteMealReducer';
import getMealReducer from './getMealReducer';
import addMenuReducer from './addMenuReducer';
import getMenuReducer from './getMenuReducer';
import addOrderReducer from './addOrderReducer';
import getOrderReducer from './getOrderReducer';

const mainReducer = combineReducers({
  user: user_reducer,
  signupData: signUpReducer,
  authData: loginReducer,
  adminData: adminloginReducer,
  meals: getMealReducer,
  addMeal: addMealReducer,
  updateMeal: updateMealReducer,
  deleteMeal: deleteMealReducer,
  menus: getMenuReducer,
  addMenu: addMenuReducer,
  orders: getOrderReducer,
  addOrder: addOrderReducer
});

export default mainReducer;
