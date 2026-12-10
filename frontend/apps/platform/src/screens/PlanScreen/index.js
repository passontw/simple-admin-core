import { connect } from 'react-redux';
import { planActions, selectCrud } from '@sa/core';
import { crudDispatch } from '@sa/features';

import PlanView from './view';

export default connect(selectCrud('plan'), crudDispatch(planActions))(PlanView);
