import { connect } from 'react-redux';
import { departmentActions, forceLogoutUser, roleActions, selectCrud, userActions } from '@sa/core';

import { crudDispatch } from '../../utils/crudProps';
import UserView from './view';

const selectUser = selectCrud('user');

const mapState = (state) => ({
    ...selectUser(state),
    roles: state.role.options,
    departments: state.department.options
});

export default connect(mapState, {
    ...crudDispatch(userActions),
    loadRoles: roleActions.loadOptions,
    loadDepartments: departmentActions.loadOptions,
    onForceLogout: forceLogoutUser
})(UserView);
