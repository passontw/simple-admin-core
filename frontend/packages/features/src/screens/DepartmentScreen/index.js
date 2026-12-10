import { connect } from 'react-redux';
import { departmentActions, selectCrud } from '@sa/core';

import { crudDispatch } from '../../utils/crudProps';
import DepartmentView from './view';

const selectDepartment = selectCrud('department');

export default connect((state) => ({ ...selectDepartment(state), departments: state.department.options }), {
    ...crudDispatch(departmentActions),
    loadDepartments: departmentActions.loadOptions
})(DepartmentView);
