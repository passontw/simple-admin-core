import { roleApi } from '../apis/role';
import { createCrudSagas } from './createCrudSagas';

export const roleSagas = createCrudSagas('role', roleApi);
