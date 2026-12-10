import types from '../constants/actionTypes';
import initialState from './initialState';

export default function dashboardReducer(dashboard = initialState.dashboard, { type, payload }) {
    return type === types.DASHBOARD_GET_SUCCESS ? payload : dashboard;
}
