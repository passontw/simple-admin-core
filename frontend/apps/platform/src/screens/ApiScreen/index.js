import { connect } from 'react-redux';
import { endpointActions, selectCrud } from '@sa/core';
import { crudDispatch } from '@sa/features';

import ApiView from './view';

export default connect(selectCrud('endpoint'), crudDispatch(endpointActions))(ApiView);
