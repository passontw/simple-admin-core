import { connect } from 'react-redux';
import { resetPassword, sendCaptcha } from '@sa/core';

import ForgotPasswordView from './view';

export default connect(null, {
    onResetPassword: resetPassword,
    onSendCaptcha: sendCaptcha
})(ForgotPasswordView);
