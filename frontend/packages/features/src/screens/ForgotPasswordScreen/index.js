import { connect } from 'react-redux';
import { loadLoginHints, resetPassword, sendCaptcha } from '@sa/core';

import ForgotPasswordView from './view';

export default connect(({ loginHints }) => ({ captcha: loginHints.captcha }), {
    onLoadHints: loadLoginHints,
    onResetPassword: resetPassword,
    onSendCaptcha: sendCaptcha
})(ForgotPasswordView);
