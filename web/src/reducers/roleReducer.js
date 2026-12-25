import types from "constants/actionTypes";
import createCrudReducer from "./createCrudReducer";
import initialState from "./initialState";

const crudReducer = createCrudReducer('ROLE', initialState.role);

export default function reducer(role = { ...initialState.role }, action) {
  switch (action.type) {
    case types.ROLE_OPTIONS_SUCCESS:
      return { ...role, options: action.payload.data ?? [] };
    default:
      return crudReducer(role, action);
  }
}
