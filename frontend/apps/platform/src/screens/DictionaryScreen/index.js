import { connect } from 'react-redux';
import { dictionaryActions, selectCrud } from '@sa/core';
import { crudDispatch } from '@sa/features';

import DictionaryView from './view';

export default connect(selectCrud('dictionary'), crudDispatch(dictionaryActions))(DictionaryView);
