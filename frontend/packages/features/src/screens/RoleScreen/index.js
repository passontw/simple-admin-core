import { connect } from 'react-redux';
import { roleActions, selectCrud } from '@sa/core';

import { crudDispatch } from '../../utils/crudProps';
import RoleView from './view';

export default connect(selectCrud('role'), crudDispatch(roleActions))(RoleView);
