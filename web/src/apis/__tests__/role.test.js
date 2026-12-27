import server from '../index';
import { listRoles, getRole, createRole, updateRole, deleteRoles } from '../role';

const envelope = (data) => ({ data: { code: 0, msg: 'ok', data } });

describe('role apis', () => {
  beforeEach(() => {
    vi.spyOn(server, 'post').mockResolvedValue(envelope(undefined));
  });

  afterEach(() => vi.restoreAllMocks());

  it('should post page and pageSize to /role/list and unwrap data', async () => {
    server.post.mockResolvedValue(envelope({ total: 1, data: [{ id: 1 }] }));

    await expect(listRoles({ page: 1, pageSize: 10 })).resolves.toEqual({ total: 1, data: [{ id: 1 }] });
    expect(server.post).toHaveBeenCalledWith('/role/list', { page: 1, pageSize: 10 });
  });

  it('should post id to /role and unwrap data', async () => {
    server.post.mockResolvedValue(envelope({ id: 1, name: 'admin' }));

    await expect(getRole(1)).resolves.toEqual({ id: 1, name: 'admin' });
    expect(server.post).toHaveBeenCalledWith('/role', { id: 1 });
  });

  it('should post values to /role/create', async () => {
    const values = { name: 'admin' };

    await createRole(values);

    expect(server.post).toHaveBeenCalledWith('/role/create', values);
  });

  it('should post values to /role/update', async () => {
    const values = { id: 1, name: 'admin' };

    await updateRole(values);

    expect(server.post).toHaveBeenCalledWith('/role/update', values);
  });

  it('should post ids to /role/delete', async () => {
    await deleteRoles([1]);

    expect(server.post).toHaveBeenCalledWith('/role/delete', { ids: [1] });
  });
});
