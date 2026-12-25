import types from "constants/actionTypes";
import initialState from "./initialState";

export default function reducer(
  dashboard = { ...initialState.dashboard },
  { type, payload }
) {
  switch (type) {
    case types.DASHBOARD_SUMMARY_SUCCESS:
      return { ...dashboard, employeeTotal: payload.employeeTotal, roleTotal: payload.roleTotal };
    default:
      return dashboard;
  }
}
