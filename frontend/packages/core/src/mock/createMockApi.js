import { createAuthApi } from './auth';
import { createResource } from './resource';
import { fail, respond } from './response';
import { createSeed, SYSTEM_VERSION } from './seed';

const authorityApi = (menus, apis) => ({
    getMenuIds: (id) => respond(menus[id] ?? []),
    saveMenuIds: (id, menuIds) => {
        menus[id] = [...menuIds];
        return respond(undefined, '菜單權限已儲存');
    },
    getApis: (id) => respond(apis[id] ?? []),
    saveApis: (id, list) => {
        apis[id] = structuredClone(list);
        return respond(undefined, '接口權限已儲存');
    }
});

const hasChildren = (ids, rows) =>
    rows.some((row) => ids.includes(row.parentId) && !ids.includes(row.id)) ? '請先刪除下層資料' : null;

/**
 * 建立記憶體版 API，由 apis/ 使用。
 * 資料只存在於本次頁面載入期間。
 */
export const createMockApi = (scope, { getToken = () => null } = {}) => {
    const db = createSeed(scope);

    const users = createResource(db.users, {
        createId: () => crypto.randomUUID(),
        unique: [['username']],
        hidden: ['password']
    });

    const shared = {
        auth: createAuthApi({ scope, db, users, getToken }),
        dashboard: { get: () => respond({ version: SYSTEM_VERSION }) },
        user: {
            ...users,
            forceLogout: (id) => {
                db.tokens.filter((token) => token.uuid === id).forEach((token) => (token.status = 2));
                return respond(undefined, '已強制登出');
            }
        },
        role: createResource(db.roles, { unique: [['code']] }),
        department: createResource(db.departments, { validateRemove: hasChildren }),
        position: createResource(db.positions, { unique: [['code']] }),
        menu: createResource(db.menus, { validateRemove: hasChildren }),
        endpoint: createResource(db.apis, { unique: [['path', 'method']] }),
        roleAuthority: authorityApi(db.roleMenus, db.roleApis)
    };

    if (scope !== 'platform') return shared;

    const ownerMatches = (field) => (token, value) =>
        String(db.users.find((user) => user.id === token.uuid)?.[field] ?? '')
            .toLowerCase()
            .includes(value.toLowerCase());

    const dictionaries = createResource(db.dictionaries, { unique: [['name']] });
    const tenants = createResource(db.tenants, { unique: [['name']] });

    return {
        ...shared,
        dictionary: {
            ...dictionaries,
            remove: async (ids) => {
                await dictionaries.remove(ids);
                const orphans = db.dictionaryDetails.filter((detail) => ids.includes(detail.dictionaryId));
                orphans.forEach((detail) => db.dictionaryDetails.splice(db.dictionaryDetails.indexOf(detail), 1));
                return respond(undefined, '刪除成功');
            }
        },
        dictionaryDetail: createResource(db.dictionaryDetails, {
            unique: [['dictionaryId', 'key']],
            filters: { dictionaryId: (row, value) => row.dictionaryId === value }
        }),
        oauthProvider: createResource(db.oauthProviders, { unique: [['name']] }),
        token: createResource(db.tokens, {
            createId: () => crypto.randomUUID(),
            filters: {
                nickname: ownerMatches('nickname'),
                email: ownerMatches('email')
            }
        }),
        tenant: {
            ...tenants,
            reauthorizeAdmin: (id) =>
                db.tenants.some((tenant) => tenant.id === id) ? respond(undefined, '已重置租戶管理員權限') : fail('找不到租戶')
        },
        plan: createResource(db.plans, { unique: [['name']] }),
        planAuthority: authorityApi(db.planMenus, db.planApis)
    };
};
