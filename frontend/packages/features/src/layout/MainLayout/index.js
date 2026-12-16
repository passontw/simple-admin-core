import { connect } from 'react-redux';
import { changeCustomization, clearCache, copyCustomization, lock, logout, unlock } from '@sa/core';

import MainLayoutView from './view';

const mapState = ({ auth, customization, dashboard }) => ({
    session: auth.session,
    locked: auth.locked,
    unlockError: auth.unlockError,
    customization,
    version: dashboard.version
});

export default connect(mapState, {
    onCustomizationChange: changeCustomization,
    onCopyCustomization: copyCustomization,
    onClearCache: clearCache,
    onLock: lock,
    onUnlock: unlock,
    onLogout: logout
})(MainLayoutView);
