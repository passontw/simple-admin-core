import { connect } from 'react-redux';
import { notifyInfo, rememberAccount, sendCaptcha, signIn } from '@sa/core';

import LoginView from './view';

const mapState = ({ auth, rememberedAccount }) => ({
    pending: auth.pending,
    error: auth.error,
    rememberedAccount
});

export default connect(mapState, {
    onRemember: rememberAccount,
    onSignIn: signIn,
    onSendCaptcha: sendCaptcha,
    onNotify: notifyInfo
})(LoginView);
