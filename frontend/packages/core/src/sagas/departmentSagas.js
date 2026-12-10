import { departmentApi } from '../apis/department';
import { createCrudSagas } from './createCrudSagas';

export const departmentSagas = createCrudSagas('department', departmentApi, { refreshOptions: true });
