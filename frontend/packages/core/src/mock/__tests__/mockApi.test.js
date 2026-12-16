import { createMockApi } from '../createMockApi';
import { DEV_CREDENTIALS, MOCK_CAPTCHA } from '../seed';

const rows = async (resource, params) => (await resource.list(params)).data;

describe('mock API', () => {
    it('should wrap list results in the backend response envelope', async () => {
        const response = await createMockApi('platform').role.list({ page: 1, pageSize: 20 });

        expect(response).toMatchObject({ code: 0, data: { total: 2 } });
        expect(response.data.data.map((role) => role.code)).toEqual(['001', '002']);
    });

    it('should paginate and filter', async () => {
        const { endpoint } = createMockApi('platform');

        const all = await rows(endpoint);
        const second = await rows(endpoint, { page: 2, pageSize: 20 });

        expect(second.total).toBe(all.total);
        expect(second.data[0]).toEqual(all.data[20]);
    });

    it('should create, update and remove rows', async () => {
        const { role } = createMockApi('platform');

        await role.create({ name: '測試角色', code: '099', sort: 9, status: 1 });
        const [created] = (await rows(role, { code: '099' })).data;
        await role.update({ id: created.id, status: 2 });

        expect((await role.getById(created.id)).data).toMatchObject({ name: '測試角色', status: 2 });
        await role.remove([created.id]);
        expect((await rows(role)).total).toBe(2);
    });

    it('should reject duplicate unique values', async () => {
        const { role } = createMockApi('platform');

        await expect(role.create({ name: '重複', code: '001' })).rejects.toThrow('資料重複');
    });

    it('should never expose passwords and keep them when an update sends a blank one', async () => {
        let token;
        const api = createMockApi('platform', { getToken: () => token });
        const [admin] = (await rows(api.user)).data;
        expect(admin).not.toHaveProperty('password');

        await api.user.update({ id: admin.id, password: '' });
        const login = await api.auth.login('account', { ...DEV_CREDENTIALS.platform, captcha: MOCK_CAPTCHA });

        token = login.data.token;
        expect((await api.auth.getUserInfo()).data.username).toBe('admin');
    });

    it('should reject wrong credentials and captcha', async () => {
        const api = createMockApi('platform');
        const values = { ...DEV_CREDENTIALS.platform, captcha: MOCK_CAPTCHA };

        await expect(api.auth.login('account', { ...values, password: 'wrong-password' })).rejects.toThrow('帳號或密碼錯誤');
        await expect(api.auth.login('account', { ...values, captcha: '00000' })).rejects.toThrow('驗證碼錯誤');
    });

    it('should not accept a token issued for the other application', async () => {
        let token;
        const platform = createMockApi('platform');
        const tenant = createMockApi('tenant', { getToken: () => token });
        token = (await platform.auth.login('account', { ...DEV_CREDENTIALS.platform, captcha: MOCK_CAPTCHA })).data.token;

        await expect(tenant.auth.getUserInfo()).rejects.toMatchObject({ code: 401 });
    });

    it('should block deleting a menu that still has children', async () => {
        const { menu } = createMockApi('platform');
        const system = (await rows(menu)).data.find((item) => item.path === '/system');

        await expect(menu.remove([system.id])).rejects.toThrow('請先刪除下層資料');
    });

    it('should save permissions per role', async () => {
        const api = createMockApi('platform');

        await api.roleAuthority.saveMenuIds(2, [1]);

        expect((await api.roleAuthority.getMenuIds(2)).data).toEqual([1]);
        expect((await api.roleAuthority.getMenuIds(1)).data.length).toBeGreaterThan(1);
    });
});
