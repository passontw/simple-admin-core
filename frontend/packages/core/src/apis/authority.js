import { getServer } from './index';

/** owner: 'role' | 'plan' */
const authority = (owner) => getServer()[`${owner}Authority`];

export const authorityApi = {
    getMenuIds: (owner, id) => authority(owner).getMenuIds(id),
    saveMenuIds: (owner, id, menuIds) => authority(owner).saveMenuIds(id, menuIds),
    getApis: (owner, id) => authority(owner).getApis(id),
    saveApis: (owner, id, apis) => authority(owner).saveApis(id, apis)
};
