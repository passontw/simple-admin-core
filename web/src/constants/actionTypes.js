import constants from 'flux-constants';

const syncActionTypes = [
  'CUSTOMIZATION_SET_MENU',
  'CUSTOMIZATION_MENU_TOGGLE',
  'CUSTOMIZATION_MENU_OPEN',
  'CUSTOMIZATION_SET_FONT_FAMILY',
  'CUSTOMIZATION_SET_BORDER_RADIUS',
  'SIGN_OUT',
  'EMPLOYEE_FORM_RESET',
  'ROLE_FORM_RESET',
  'START_FETCHING',
  'STOP_FETCHING',
];

export const basicAsyncActionTypes = [
  'SIGN_IN',
  'LOGOUT',
  'DASHBOARD_SUMMARY',
  'EMPLOYEE_LIST',
  'EMPLOYEE_DETAIL',
  'EMPLOYEE_SAVE',
  'EMPLOYEE_DELETE',
  'ROLE_LIST',
  'ROLE_OPTIONS',
  'ROLE_DETAIL',
  'ROLE_SAVE',
  'ROLE_DELETE',
];

export const asyncActionTypes = basicAsyncActionTypes.reduce((result, actionType) => {
  return [
    ...result,
    actionType,
    `${actionType}_SUCCESS`,
    `${actionType}_ERROR`
  ];
}, []);

export default constants([...asyncActionTypes, ...syncActionTypes]);
