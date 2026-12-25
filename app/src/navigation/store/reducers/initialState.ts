const authState = {
  isAuth: false,
  user: {} as { id?: number; username?: string; nickname?: string },
  message: '',
};

const fetchingState = {
  pendingActionTypes: [] as string[],
};

const initialState = {
  auth: authState,
  fetching: fetchingState,
};

export default initialState;
