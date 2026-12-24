import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

const AuthWrapper = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.primary.light,
  minHeight: '100vh',
}));

const AuthWrapper1 = ({ children }) => (
  <AuthWrapper>{children}</AuthWrapper>
);

export default AuthWrapper1;
