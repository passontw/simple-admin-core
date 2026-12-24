const authState = {
  isAuth: false,
  token: '',
  user: {},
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

const initialState = {
  auth: authState,
  fetching: fetchingState,
  customization: customizationState,
};

export default initialState;
