import server from '../index';
import { listEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployees } from '../employee';

const envelope = (data) => ({ data: { code: 0, msg: 'ok', data } });

describe('employee apis', () => {
  beforeEach(() => {
    vi.spyOn(server, 'post').mockResolvedValue(envelope(undefined));
  });

  afterEach(() => vi.restoreAllMocks());

  it('should post page and pageSize to /user/list and unwrap data', async () => {
    server.post.mockResolvedValue(envelope({ total: 1, data: [{ id: 'uuid-1' }] }));

    await expect(listEmployees({ page: 1, pageSize: 10 })).resolves.toEqual({ total: 1, data: [{ id: 'uuid-1' }] });
    expect(server.post).toHaveBeenCalledWith('/user/list', { page: 1, pageSize: 10 });
  });

  it('should post id to /user and unwrap data', async () => {
    server.post.mockResolvedValue(envelope({ id: 'uuid-1', username: 'admin' }));

    await expect(getEmployee('uuid-1')).resolves.toEqual({ id: 'uuid-1', username: 'admin' });
    expect(server.post).toHaveBeenCalledWith('/user', { id: 'uuid-1' });
  });

  it('should post values to /user/create', async () => {
    const values = { username: 'admin' };

    await createEmployee(values);

    expect(server.post).toHaveBeenCalledWith('/user/create', values);
  });

  it('should post values to /user/update', async () => {
    const values = { id: 'uuid-1', username: 'admin' };

    await updateEmployee(values);

    expect(server.post).toHaveBeenCalledWith('/user/update', values);
  });

  it('should post ids to /user/delete', async () => {
    await deleteEmployees(['uuid-1']);

    expect(server.post).toHaveBeenCalledWith('/user/delete', { ids: ['uuid-1'] });
  });
});
