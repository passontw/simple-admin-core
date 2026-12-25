const authState = {
  isAuth: false,
  token: '',
  user: {},
  errorMessage: '',
};

const customizationState = {
  isOpen: [],
  fontFamily: `'Roboto', sans-serif`,
  borderRadius: 12,
  opened: false,
};

const fetchingState = {
  pendingActionTypes: [],
};

const dashboardState = {
  employeeTotal: 0,
  roleTotal: 0,
};

const crudState = {
  list: [],
  total: 0,
  current: null,
  saved: false,
  errorMessage: '',
};

const employeeState = { ...crudState };

const roleState = { ...crudState, options: [] };

const initialState = {
  auth: authState,
  fetching: fetchingState,
  customization: customizationState,
  dashboard: dashboardState,
  employee: employeeState,
  role: roleState,
};

export default initialState;
