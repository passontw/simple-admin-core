import { createTheme } from '@mui/material/styles';
import { defaultThemeOptions } from './defaultTheme';

const avatar = (size) => ({
  width: size,
  height: size,
  fontSize: '1.2rem',
  transition: 'all .2s ease-in-out',
});

const buildTheme = ({ fontFamily, borderRadius }) => {
  const base = createTheme(defaultThemeOptions);

  return createTheme({
    ...defaultThemeOptions,
    shape: { borderRadius },
    palette: {
      ...defaultThemeOptions.palette,
      primary: {
        ...defaultThemeOptions.palette.primary,
        200: '#90caf9',
        800: '#1565c0',
      },
      orange: { light: '#fbe9e7', main: '#ffab91', dark: '#d84315' },
      background: { paper: '#ffffff', default: '#eef2f6' },
    },
    typography: {
      ...defaultThemeOptions.typography,
      fontFamily,
      mainContent: {
        backgroundColor: '#eef2f6',
        width: '100%',
        minHeight: 'calc(100vh - 88px)',
        flexGrow: 1,
        padding: '20px',
        marginTop: '88px',
        marginRight: '20px',
        borderRadius: `${borderRadius}px`,
      },
      menuCaption: {
        fontSize: '0.875rem',
        fontWeight: 500,
        color: base.palette.grey[900],
        padding: '6px',
        textTransform: 'capitalize',
        marginTop: '10px',
      },
      subMenuCaption: {
        fontSize: '0.6875rem',
        fontWeight: 500,
        color: base.palette.grey[500],
        textTransform: 'capitalize',
      },
      commonAvatar: { cursor: 'pointer', borderRadius: '8px' },
      smallAvatar: avatar('22px'),
      mediumAvatar: avatar('34px'),
      largeAvatar: avatar('44px'),
      customInput: {
        marginTop: 1,
        marginBottom: 1,
      },
    },
  });
};

export default buildTheme;
