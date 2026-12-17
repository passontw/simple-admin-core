import { connect } from 'react-redux';
import { forceLogoutUser, roleActions, selectCrud, userActions } from '@sa/core';

import { crudDispatch } from '../../utils/crudProps';
import UserView from './view';

const selectUser = selectCrud('user');

const mapState = (state) => ({
    ...selectUser(state),
    roles: state.role.options
});

export default connect(mapState, {
    ...crudDispatch(userActions),
    loadRoles: roleActions.loadOptions,
    onForceLogout: forceLogoutUser
})(UserView);
