import { connect } from 'react-redux';
import { dictionaryActions, dictionaryDetailActions, getDictionary, selectCrud } from '@sa/core';
import { crudDispatch } from '@sa/features';

import DictionaryDetailView from './view';

const selectDetail = selectCrud('dictionaryDetail');

export default connect((state) => ({ ...selectDetail(state), dictionary: state.dictionary.current }), {
    ...crudDispatch(dictionaryDetailActions),
    onLoadDictionary: getDictionary,
    onResetDictionary: dictionaryActions.reset
})(DictionaryDetailView);
