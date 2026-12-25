import { combineReducers } from 'redux';
import auth from './authReducer';
import customization from './customizationReducer';
import dashboard from './dashboardReducer';
import employee from './employeeReducer';
import fetching from './fetchingReducer';
import role from './roleReducer';

const appReducer = combineReducers({
  auth,
  fetching,
  customization,
  dashboard,
  employee,
  role,
});

const rootReducer = (state, action) => {
  return appReducer(state, action);
};

export default rootReducer;
