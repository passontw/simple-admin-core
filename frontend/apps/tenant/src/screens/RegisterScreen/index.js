import { connect } from 'react-redux';
import { loadLoginHints, sendCaptcha, signUp } from '@sa/core';

import RegisterView from './view';

export default connect(({ loginHints }) => ({ captcha: loginHints.captcha }), {
    onLoadHints: loadLoginHints,
    onSignUp: signUp,
    onSendCaptcha: sendCaptcha
})(RegisterView);
