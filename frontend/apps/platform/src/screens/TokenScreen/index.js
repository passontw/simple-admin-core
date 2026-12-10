import { connect } from 'react-redux';
import { tokenActions, selectCrud } from '@sa/core';
import { crudDispatch } from '@sa/features';

import TokenView from './view';

export default connect(selectCrud('token'), crudDispatch(tokenActions))(TokenView);
