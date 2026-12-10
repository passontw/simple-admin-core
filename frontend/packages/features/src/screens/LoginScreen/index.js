import { connect } from 'react-redux';
import { loadLoginHints, notifyInfo, rememberAccount, sendCaptcha, signIn } from '@sa/core';

import LoginView from './view';

const mapState = ({ auth, loginHints, rememberedAccount }) => ({
    pending: auth.pending,
    error: auth.error,
    captcha: loginHints.captcha,
    credentials: loginHints.credentials,
    rememberedAccount
});

export default connect(mapState, {
    onLoadHints: loadLoginHints,
    onRemember: rememberAccount,
    onSignIn: signIn,
    onSendCaptcha: sendCaptcha,
    onNotify: notifyInfo
})(LoginView);
