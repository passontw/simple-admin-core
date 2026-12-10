import types from '../constants/actionTypes';
import initialState from './initialState';

export default function customizationReducer(customization = initialState.customization, { type, payload }) {
    return type === types.CUSTOMIZATION_SET ? { ...customization, ...payload } : customization;
}
