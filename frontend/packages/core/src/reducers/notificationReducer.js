import types from '../constants/actionTypes';
import initialState from './initialState';

export default function notificationReducer(notification = initialState.notification, { type, payload }) {
    switch (type) {
        case types.NOTIFY:
            return payload;
        case types.NOTIFY_CLOSE:
            return null;
        default:
            return notification;
    }
}
