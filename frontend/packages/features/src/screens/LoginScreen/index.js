import { connect } from 'react-redux';
import { authApi, notifyInfo, rememberAccount, sendCaptcha, signIn } from '@sa/core';

import LoginView from './view';

const mapState = ({ auth, rememberedAccount, app }) => ({
    pending: auth.pending,
    error: auth.error,
    rememberedAccount,
    scope: app.scope
});

const mapDispatch = (dispatch) => ({
    onRemember: (data) => dispatch(rememberAccount(data)),
    onSignIn: (mode, values) => dispatch(signIn(mode, values)),
    onSendCaptcha: (mode, target) => dispatch(sendCaptcha(mode, target)),
    onNotify: (msg) => dispatch(notifyInfo(msg)),
    onGetCaptcha: () => authApi.getCaptcha()
});

export default connect(mapState, mapDispatch)(LoginView);
