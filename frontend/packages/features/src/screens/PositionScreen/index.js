import { connect } from 'react-redux';
import { positionActions, selectCrud } from '@sa/core';

import { crudDispatch } from '../../utils/crudProps';
import PositionView from './view';

export default connect(selectCrud('position'), crudDispatch(positionActions))(PositionView);
