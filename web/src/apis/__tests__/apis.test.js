import server from '../index';
import { setupInterceptors } from '../interceptors';
import { loginResult, logoutRequest } from '../auth';
import { listEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployees } from '../employee';
import { listRoles, getRole, createRole, updateRole, deleteRoles } from '../role';

const envelope = (data) => ({ data: { code: 0, msg: 'ok', data } });

describe('apis', () => {
  beforeEach(() => {
    vi.spyOn(server, 'post').mockResolvedValue(envelope({ total: 0 }));
    vi.spyOn(server, 'get').mockResolvedValue(envelope(undefined));
  });

  afterEach(() => vi.restoreAllMocks());

  it('should post username and password to /user/login and unwrap data', async () => {
    server.post.mockResolvedValue(envelope({ userId: 'uuid-1', token: 't', expire: 1 }));

    await expect(loginResult({ username: 'admin', password: 'secret1', extra: 'x' })).resolves.toEqual({
      userId: 'uuid-1',
      token: 't',
      expire: 1,
    });
    expect(server.post).toHaveBeenCalledWith('/user/login', { username: 'admin', password: 'secret1' });
  });

  it('should get /user/logout', async () => {
    await logoutRequest();

    expect(server.get).toHaveBeenCalledWith('/user/logout');
  });

  it('should call the employee endpoints', async () => {
    await listEmployees({ page: 1, pageSize: 10, extra: 'x' });
    await getEmployee('uuid-1');
    await createEmployee({ username: 'a' });
    await updateEmployee({ id: 'uuid-1' });
    await deleteEmployees(['uuid-1']);

    expect(server.post.mock.calls).toEqual([
      ['/user/list', { page: 1, pageSize: 10 }],
      ['/user', { id: 'uuid-1' }],
      ['/user/create', { username: 'a' }],
      ['/user/update', { id: 'uuid-1' }],
      ['/user/delete', { ids: ['uuid-1'] }],
    ]);
  });

  it('should call the role endpoints', async () => {
    await listRoles({ page: 1, pageSize: 10 });
    await getRole(1);
    await createRole({ name: 'a' });
    await updateRole({ id: 1 });
    await deleteRoles([1]);

    expect(server.post.mock.calls).toEqual([
      ['/role/list', { page: 1, pageSize: 10 }],
      ['/role', { id: 1 }],
      ['/role/create', { name: 'a' }],
      ['/role/update', { id: 1 }],
      ['/role/delete', { ids: [1] }],
    ]);
  });
});

describe('setupInterceptors', () => {

  it('should attach the bearer token to requests and sign out on 401', async () => {
    const dispatch = vi.fn();
    const state = { auth: { token: 'token-1' } };
    setupInterceptors({ dispatch, getState: () => state });

    const requestHandler = server.interceptors.request.handlers.at(-1).fulfilled;
    const config = requestHandler({ headers: {} });
    expect(config.headers.Authorization).toBe('Bearer token-1');

    state.auth.token = '';
    expect(requestHandler({ headers: {} }).headers.Authorization).toBeUndefined();

    const rejected = server.interceptors.response.handlers.at(-1).rejected;
    await expect(rejected({ response: { status: 401 } })).rejects.toBeDefined();
    expect(dispatch).toHaveBeenCalledWith({ type: 'SIGN_OUT' });
  });
});
