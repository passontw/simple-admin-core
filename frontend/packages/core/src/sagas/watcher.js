import { takeEvery, takeLatest } from 'redux-saga/effects';

import types, { CRUD_DOMAINS } from '../constants/actionTypes';
import {
    getLoginHintsSaga,
    getUserInfoSaga,
    logoutSaga,
    resetPasswordSaga,
    sendCaptchaSaga,
    signInSaga,
    signUpSaga,
    unlockSaga
} from './authSagas';
import { getAuthoritySaga, saveAuthoritySaga } from './authoritySagas';
import { clearCacheSaga, copyCustomizationSaga } from './customizationSagas';
import { getDashboardSaga } from './dashboardSagas';
import { departmentSagas } from './departmentSagas';
import { dictionaryDetailSagas } from './dictionaryDetailSagas';
import { dictionarySagas, getDictionarySaga } from './dictionarySagas';
import { endpointSagas } from './endpointSagas';
import { menuSagas } from './menuSagas';
import { oauthProviderSagas } from './oauthProviderSagas';
import { planSagas } from './planSagas';
import { positionSagas } from './positionSagas';
import { changePasswordSaga, copyAccessTokenSaga, getProfileSaga, updateProfileSaga } from './profileSagas';
import { roleSagas } from './roleSagas';
import { reauthorizeAdminSaga, tenantSagas } from './tenantSagas';
import { tokenSagas } from './tokenSagas';
import { forceLogoutSaga, userSagas } from './userSagas';

const crudSagas = [
    userSagas,
    roleSagas,
    departmentSagas,
    positionSagas,
    menuSagas,
    endpointSagas,
    dictionarySagas,
    dictionaryDetailSagas,
    oauthProviderSagas,
    tokenSagas,
    tenantSagas,
    planSagas
];

export function* watchCrudSaga({ key, list, options, create, update, remove }) {
    const domain = CRUD_DOMAINS[key];
    yield takeLatest(types[`${domain}_LIST`], list);
    yield takeLatest(types[`${domain}_OPTIONS`], options);
    yield takeEvery(types[`${domain}_CREATE`], create);
    yield takeEvery(types[`${domain}_UPDATE`], update);
    yield takeEvery(types[`${domain}_REMOVE`], remove);
}

export function* watchAuthSaga() {
    yield takeLatest(types.SIGN_IN, signInSaga);
    yield takeLatest(types.LOGOUT_REQUEST, logoutSaga);
    yield takeLatest(types.USER_INFO_GET, getUserInfoSaga);
    yield takeLatest(types.LOGIN_HINTS_GET, getLoginHintsSaga);
    yield takeLatest(types.SIGN_UP, signUpSaga);
    yield takeLatest(types.RESET_PASSWORD, resetPasswordSaga);
    yield takeEvery(types.SEND_CAPTCHA, sendCaptchaSaga);
    yield takeLatest(types.UNLOCK, unlockSaga);
}

export function* watchFeatureSaga() {
    yield takeLatest(types.DASHBOARD_GET, getDashboardSaga);
    yield takeLatest(types.PROFILE_GET, getProfileSaga);
    yield takeEvery(types.PROFILE_UPDATE, updateProfileSaga);
    yield takeEvery(types.PASSWORD_CHANGE, changePasswordSaga);
    yield takeLatest(types.ACCESS_TOKEN_COPY, copyAccessTokenSaga);
    yield takeLatest(types.CUSTOMIZATION_COPY, copyCustomizationSaga);
    yield takeLatest(types.CACHE_CLEAR, clearCacheSaga);
    yield takeEvery(types.USER_FORCE_LOGOUT, forceLogoutSaga);
    yield takeEvery(types.TENANT_REAUTHORIZE, reauthorizeAdminSaga);
    yield takeLatest(types.DICTIONARY_GET, getDictionarySaga);
    yield takeLatest(types.AUTHORITY_GET, getAuthoritySaga);
    yield takeEvery(types.AUTHORITY_SAVE, saveAuthoritySaga);
}

export const watchers = [...crudSagas.map((sagas) => [watchCrudSaga, sagas]), [watchAuthSaga], [watchFeatureSaga]];
