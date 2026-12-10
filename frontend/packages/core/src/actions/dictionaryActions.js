import types from '../constants/actionTypes';
import { createCrudActions } from './createCrudActions';

export const dictionaryActions = createCrudActions('dictionary');

export const getDictionary = (id) => ({ type: types.DICTIONARY_GET, payload: { id } });
