import types from '../constants/actionTypes';

const notify = (severity) => (text) => ({ type: types.NOTIFY, payload: { text, severity } });

export const notifySuccess = notify('success');
export const notifyInfo = notify('info');
export const notifyError = notify('error');
export const closeNotification = () => ({ type: types.NOTIFY_CLOSE });
