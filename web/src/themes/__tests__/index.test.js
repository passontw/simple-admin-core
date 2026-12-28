import buildTheme from '../index';

describe('buildTheme', () => {
  it('should apply the given borderRadius and fontFamily to the theme', () => {
    const theme = buildTheme({ fontFamily: 'Roboto', borderRadius: 8 });

    expect(theme.shape.borderRadius).toBe(8);
    expect(theme.typography.fontFamily).toBe('Roboto');
  });

  it('should extend the default palette with primary 200/800 and the orange color', () => {
    const theme = buildTheme({ fontFamily: 'Roboto', borderRadius: 4 });

    expect(theme.palette.primary[200]).toBe('#90caf9');
    expect(theme.palette.primary[800]).toBe('#1565c0');
    expect(theme.palette.orange).toEqual({ light: '#fbe9e7', main: '#ffab91', dark: '#d84315' });
  });

  it('should compute avatar sizes for small/medium/large', () => {
    const theme = buildTheme({ fontFamily: 'Roboto', borderRadius: 4 });

    expect(theme.typography.smallAvatar).toMatchObject({ width: '22px', height: '22px' });
    expect(theme.typography.mediumAvatar).toMatchObject({ width: '34px', height: '34px' });
    expect(theme.typography.largeAvatar).toMatchObject({ width: '44px', height: '44px' });
  });
});
