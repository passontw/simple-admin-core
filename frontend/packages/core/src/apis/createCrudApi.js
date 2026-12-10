import { getServer } from './index';

export const createCrudApi = (resource) => ({
    list: (params) => getServer()[resource].list(params),
    getById: (id) => getServer()[resource].getById(id),
    create: (values) => getServer()[resource].create(values),
    update: (values) => getServer()[resource].update(values),
    remove: (ids) => getServer()[resource].remove(ids)
});
