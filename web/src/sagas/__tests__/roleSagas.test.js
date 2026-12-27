import types from 'constants/actionTypes';
import { testSaga, expectSaga } from 'redux-saga-test-plan';
import { listRoles, getRole, createRole, updateRole, deleteRoles } from 'apis/role';
import { roleListAction } from 'actions/roleActions';
import {
  roleListSaga,
  roleOptionsSaga,
  roleDetailSaga,
  roleSaveSaga,
  roleDeleteSaga,
} from '../roleSagas';

vi.mock('apis/role', async (importOriginal) => ({
  ...(await importOriginal()),
  listRoles: vi.fn(),
}));

const query = { page: 1, pageSize: 10 };

describe('roleListSaga', () => {
  it('should put ROLE_LIST_SUCCESS with the list data when api succeeds', () => {
    const data = { total: 1, data: [{ id: 1, name: 'admin' }] };

    testSaga(roleListSaga, { payload: query })
      .next()
      .call(listRoles, query)
      .next(data)
      .put({ type: types.ROLE_LIST_SUCCESS, payload: data })
      .next()
      .isDone();
  });

  it('should put ROLE_LIST_ERROR with mapped message when api returns 403', () => {
    testSaga(roleListSaga, { payload: query })
      .next()
      .call(listRoles, query)
      .throw({ response: { status: 403, data: { code: 7, msg: 'forbidden' } } })
      .put({ type: types.ROLE_LIST_ERROR, payload: { message: '沒有權限執行此操作' } })
      .next()
      .isDone();
  });
});

describe('roleDetailSaga', () => {
  it('should put ROLE_DETAIL_SUCCESS with the role when api succeeds', () => {
    const role = { id: 1, name: 'admin' };

    testSaga(roleDetailSaga, { payload: 1 })
      .next()
      .call(getRole, 1)
      .next(role)
      .put({ type: types.ROLE_DETAIL_SUCCESS, payload: role })
      .next()
      .isDone();
  });
});

describe('roleSaveSaga', () => {
  it('should call createRole when the payload has no id', () => {
    const values = { name: 'Tester', code: 'tester' };

    testSaga(roleSaveSaga, { payload: values })
      .next()
      .call(createRole, values)
      .next()
      .put({ type: types.ROLE_SAVE_SUCCESS, payload: undefined })
      .next()
      .isDone();
  });

  it('should call updateRole when the payload has an id', () => {
    const values = { id: 1, name: 'Tester' };

    testSaga(roleSaveSaga, { payload: values })
      .next()
      .call(updateRole, values)
      .next()
      .put({ type: types.ROLE_SAVE_SUCCESS, payload: undefined })
      .next()
      .isDone();
  });

  it('should put ROLE_SAVE_ERROR with the server message when api returns 409', () => {
    const values = { name: 'Tester', code: 'tester' };

    testSaga(roleSaveSaga, { payload: values })
      .next()
      .call(createRole, values)
      .throw({ response: { status: 409, data: { code: 6, msg: '角色代碼已存在' } } })
      .put({ type: types.ROLE_SAVE_ERROR, payload: { message: '角色代碼已存在' } })
      .next()
      .isDone();
  });
});

describe('roleDeleteSaga', () => {
  it('should delete then reload the list with the same query', () => {
    testSaga(roleDeleteSaga, { payload: { ids: [1], query } })
      .next()
      .call(deleteRoles, [1])
      .next()
      .put({ type: types.ROLE_DELETE_SUCCESS, payload: undefined })
      .next()
      .put(roleListAction(query))
      .next()
      .isDone();
  });

  it('should put ROLE_DELETE_ERROR when api fails', () => {
    testSaga(roleDeleteSaga, { payload: { ids: [1], query } })
      .next()
      .call(deleteRoles, [1])
      .throw({ response: { status: 500 } })
      .put({ type: types.ROLE_DELETE_ERROR, payload: { message: '伺服器發生錯誤，請稍後再試' } })
      .next()
      .isDone();
  });
});

describe('roleOptionsSaga', () => {
  it('should request all roles and put ROLE_OPTIONS_SUCCESS', () => {
    const data = { total: 1, data: [{ id: 1, name: 'admin' }] };

    testSaga(roleOptionsSaga, { type: types.ROLE_OPTIONS })
      .next()
      .next(data)
      .put({ type: types.ROLE_OPTIONS_SUCCESS, payload: data })
      .next()
      .isDone();
  });

  it('should request all roles with a single large page via listRoles', () => {
    const data = { total: 1, data: [{ id: 1, name: 'admin' }] };
    listRoles.mockResolvedValueOnce(data);

    return expectSaga(roleOptionsSaga, { type: types.ROLE_OPTIONS })
      .put({ type: types.ROLE_OPTIONS_SUCCESS, payload: data })
      .run()
      .then(() => {
        expect(listRoles).toHaveBeenCalledWith({ page: 1, pageSize: 1000 });
      });
  });
});
