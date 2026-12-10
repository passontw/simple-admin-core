import types from '../constants/actionTypes';
import { createCrudReducer } from './createCrudReducer';

const crudReducer = createCrudReducer('dictionary');

/** current: undefined 載入中、null 找不到 */
export default function dictionaryReducer(state, action) {
    switch (action.type) {
        case types.DICTIONARY_GET:
            return { ...state, current: undefined };
        case types.DICTIONARY_GET_SUCCESS:
            return { ...state, current: action.payload };
        case types.DICTIONARY_GET_ERROR:
            return { ...state, current: null };
        default:
            return crudReducer(state, action);
    }
}
