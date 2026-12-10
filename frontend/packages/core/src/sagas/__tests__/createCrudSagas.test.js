import { call } from 'redux-saga/effects';
import { expectSaga } from 'redux-saga-test-plan';
import { throwError } from 'redux-saga-test-plan/providers';

import types from '../../constants/actionTypes';
import { positionActions } from '../../actions/positionActions';
import { notifyError, notifySuccess } from '../../actions/notificationActions';
import { positionApi } from '../../apis/position';
import { createCrudSagas } from '../createCrudSagas';

const sagas = createCrudSagas('position', positionApi);
const query = { page: 1, pageSize: 20 };
const values = { name: '經理', code: '002' };
const failure = throwError(new Error('資料重複'));

describe('crud list saga', () => {
    it('should put the rows returned by the api', () => {
        const data = { data: [{ id: 1 }], total: 1 };

        return expectSaga(sagas.list, positionActions.list(query))
            .provide([[call(positionApi.list, query), { data }]])
            .put({ type: types.POSITION_LIST_SUCCESS, payload: data })
            .run();
    });

    it('should report the failure', () =>
        expectSaga(sagas.list, positionActions.list(query))
            .provide([[call(positionApi.list, query), failure]])
            .put({ type: types.POSITION_LIST_ERROR, payload: { message: '資料重複' } })
            .put(notifyError('資料重複'))
            .run());
});

describe.each([
    ['create', 'POSITION_CREATE', positionApi.create, { values }, values, '新增成功'],
    ['update', 'POSITION_UPDATE', positionApi.update, { values }, values, '更新成功'],
    ['remove', 'POSITION_REMOVE', positionApi.remove, { ids: [1] }, [1], '刪除成功']
])('crud %s saga', (operation, type, request, payload, argument, message) => {
    it('should reload the list with the current query and then call onSuccess', async () => {
        const onSuccess = vi.fn();
        const onError = vi.fn();

        await expectSaga(sagas[operation], positionActions[operation]({ ...payload, onSuccess, onError }))
            .withState({ position: { query } })
            .provide([[call(request, argument), {}]])
            .put(notifySuccess(message))
            .put(positionActions.list(query))
            .run();

        expect(onSuccess).toHaveBeenCalledOnce();
        expect(onError).not.toHaveBeenCalled();
    });

    it('should call onError and keep the list when the api fails', async () => {
        const onSuccess = vi.fn();
        const onError = vi.fn();

        await expectSaga(sagas[operation], positionActions[operation]({ ...payload, onSuccess, onError }))
            .provide([[call(request, argument), failure]])
            .put({ type: types[`${type}_ERROR`], payload: { message: '資料重複' } })
            .put(notifyError('資料重複'))
            .not.put(positionActions.list(query))
            .run();

        expect(onSuccess).not.toHaveBeenCalled();
        expect(onError).toHaveBeenCalledOnce();
    });
});
