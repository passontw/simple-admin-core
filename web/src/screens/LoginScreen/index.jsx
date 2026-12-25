import { useDispatch, useSelector } from 'react-redux';
import { signInAction } from 'actions/authActions';
import LoginScreen from './view';

const LoginScreenContainer = () => {
  const dispatch = useDispatch();
  const isAuth = useSelector((state) => state.auth.isAuth);
  const errorMessage = useSelector((state) => state.auth.errorMessage);

  return (
    <LoginScreen
      isAuth={isAuth}
      errorMessage={errorMessage}
      handleSignIn={(values) => dispatch(signInAction(values))}
    />
  );
};

export default LoginScreenContainer;
