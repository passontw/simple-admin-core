import createCrudReducer from "./createCrudReducer";
import initialState from "./initialState";

export default createCrudReducer('EMPLOYEE', initialState.employee);
