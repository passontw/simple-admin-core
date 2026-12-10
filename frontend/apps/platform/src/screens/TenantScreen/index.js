import { connect } from 'react-redux';
import { logout, notifySuccess, planActions, reauthorizeTenantAdmin, selectCrud, tenantActions } from '@sa/core';
import { crudDispatch } from '@sa/features';

import TenantView from './view';

const selectTenant = selectCrud('tenant');

export default connect((state) => ({ ...selectTenant(state), plans: state.plan.options }), {
    ...crudDispatch(tenantActions),
    loadPlans: planActions.loadOptions,
    onReauthorize: reauthorizeTenantAdmin,
    onLogout: logout,
    onNotify: notifySuccess
})(TenantView);
