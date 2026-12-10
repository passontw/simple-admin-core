import { connect } from 'react-redux';
import { changePassword, copyAccessToken, loadProfile, resetProfile, updateProfile } from '@sa/core';

import ProfileView from './view';

export default connect(({ profile }) => ({ profile: profile.data }), {
    onLoad: loadProfile,
    onReset: resetProfile,
    onUpdate: updateProfile,
    onChangePassword: changePassword,
    onCopyToken: copyAccessToken
})(ProfileView);
