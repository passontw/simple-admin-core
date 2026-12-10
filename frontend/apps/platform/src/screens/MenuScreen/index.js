import { connect } from 'react-redux';
import { menuActions, selectCrud } from '@sa/core';
import { crudDispatch } from '@sa/features';

import MenuView from './view';

export default connect(selectCrud('menu'), crudDispatch(menuActions))(MenuView);
