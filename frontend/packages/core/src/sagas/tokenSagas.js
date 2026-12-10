import { tokenApi } from '../apis/token';
import { createCrudSagas } from './createCrudSagas';

export const tokenSagas = createCrudSagas('token', tokenApi);
