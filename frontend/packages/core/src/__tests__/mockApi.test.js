import { createMockApi } from '../mock/createMockApi';
import { DEV_CREDENTIALS, MOCK_CAPTCHA } from '../mock/seed';

const rows = async (resource, params) => (await resource.list(params)).data;

describe('mock API', () => {
    it('should wrap list results in the backend response envelope', async () => {
        const response = await createMockApi('platform').tenant.list({ page: 1, pageSize: 20 });

        expect(response).toMatchObject({ code: 0, data: { total: 2 } });
        expect(response.data.data.map((tenant) => tenant.name)).toEqual(['測試企業', 'admin']);
    });

    it('should paginate and filter', async () => {
        const { endpoint } = createMockApi('platform');

        const all = await rows(endpoint);
        const second = await rows(endpoint, { page: 2, pageSize: 20 });
        const filtered = await rows(endpoint, { group: 'tenant', method: 'POST', path: '' });

        expect(second.total).toBe(all.total);
        expect(second.data[0]).toEqual(all.data[20]);
        expect(filtered.total).toBe(6);
    });

    it('should create, update and remove rows', async () => {
        const { position } = createMockApi('platform');

        await position.create({ name: '經理', code: '002', sort: 2, status: 1 });
        const [created] = (await rows(position, { code: '002' })).data;
        await position.update({ id: created.id, status: 2 });

        expect((await position.getById(created.id)).data).toMatchObject({ name: '經理', status: 2 });
        await position.remove([created.id]);
        expect((await rows(position)).total).toBe(1);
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

    it('should reject wrong credentials, company and captcha', async () => {
        const api = createMockApi('platform');
        const values = { ...DEV_CREDENTIALS.platform, captcha: MOCK_CAPTCHA };

        await expect(api.auth.login('account', { ...values, password: 'wrong-password' })).rejects.toThrow('帳號或密碼錯誤');
        await expect(api.auth.login('account', { ...values, companyName: '測試企業' })).rejects.toThrow('找不到此企業');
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

    it('should save permissions per role and per plan', async () => {
        const api = createMockApi('platform');

        await api.roleAuthority.saveMenuIds(2, [1]);
        await api.planAuthority.saveApis(1, [{ path: '/user/list', method: 'POST' }]);

        expect((await api.roleAuthority.getMenuIds(2)).data).toEqual([1]);
        expect((await api.roleAuthority.getMenuIds(1)).data.length).toBeGreaterThan(1);
        expect((await api.planAuthority.getApis(1)).data).toEqual([{ path: '/user/list', method: 'POST' }]);
    });
});
