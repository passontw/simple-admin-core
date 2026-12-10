import { getServer } from './index';
import { createCrudApi } from './createCrudApi';

export const userApi = {
    ...createCrudApi('user'),
    forceLogout: (id) => getServer().user.forceLogout(id)
};
