import config from '../config';

describe('config', () => {
  it('should expose the expected default configuration', () => {
    expect(config).toEqual({
      basename: '',
      defaultPath: '/dashboard/default',
      fontFamily: `'Roboto', sans-serif`,
      borderRadius: 12,
    });
  });
});
