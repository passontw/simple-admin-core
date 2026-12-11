import { connect } from 'react-redux';
import { sendCaptcha, signUp } from '@sa/core';

import RegisterView from './view';

export default connect(null, {
    onSignUp: signUp,
    onSendCaptcha: sendCaptcha
})(RegisterView);
