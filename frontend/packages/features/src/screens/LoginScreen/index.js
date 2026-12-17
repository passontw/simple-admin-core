import { connect } from 'react-redux';
import { authApi, notifyInfo, rememberAccount, signIn } from '@sa/core';

import LoginView from './view';

const mapState = ({ auth, rememberedAccount }) => ({
    pending: auth.pending,
    error: auth.error,
    rememberedAccount
});

const mapDispatch = (dispatch) => ({
    onRemember: (data) => dispatch(rememberAccount(data)),
    onSignIn: (values) => dispatch(signIn(values)),
    onNotify: (msg) => dispatch(notifyInfo(msg)),
    onGetCaptcha: () => authApi.getCaptcha()
});

export default connect(mapState, mapDispatch)(LoginView);
