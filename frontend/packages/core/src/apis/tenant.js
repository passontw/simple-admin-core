import { getServer } from './index';
import { createCrudApi } from './createCrudApi';

export const tenantApi = {
    ...createCrudApi('tenant'),
    reauthorizeAdmin: (id) => getServer().tenant.reauthorizeAdmin(id)
};
