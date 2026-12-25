import { call, put } from 'redux-saga/effects';
import { listRoles, getRole, createRole, updateRole, deleteRoles } from 'apis/role';
import { roleListAction } from 'actions/roleActions';
import { createRequestSaga, errorAction, successAction } from './requestSaga';

const ALL_ROLES_QUERY = { page: 1, pageSize: 1000 };

export const roleListSaga = createRequestSaga('ROLE_LIST', listRoles);

/** 取得全部角色，供員工列表與表單對應角色名稱 */
export const roleOptionsSaga = createRequestSaga('ROLE_OPTIONS', () => listRoles(ALL_ROLES_QUERY));

export const roleDetailSaga = createRequestSaga('ROLE_DETAIL', getRole);

export function* roleSaveSaga({ payload }) {
  try {
    yield call(payload.id ? updateRole : createRole, payload);
    yield put(successAction('ROLE_SAVE'));
  } catch (error) {
    yield put(errorAction('ROLE_SAVE', error));
  }
}

/** 刪除後以原查詢條件重新載入列表 */
export function* roleDeleteSaga({ payload: { ids, query } }) {
  try {
    yield call(deleteRoles, ids);
    yield put(successAction('ROLE_DELETE'));
    yield put(roleListAction(query));
  } catch (error) {
    yield put(errorAction('ROLE_DELETE', error));
  }
}
