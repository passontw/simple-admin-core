import { connect } from 'react-redux';
import { loadAuthority, resetAuthority, saveAuthority } from '@sa/core';

import PermissionDialogView from './view';

export default connect(({ authority }) => ({ rows: authority.rows, value: authority.value }), {
    onLoad: loadAuthority,
    onSave: saveAuthority,
    onReset: resetAuthority
})(PermissionDialogView);
