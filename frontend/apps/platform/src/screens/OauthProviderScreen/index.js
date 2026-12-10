import { connect } from 'react-redux';
import { oauthProviderActions, selectCrud } from '@sa/core';
import { crudDispatch } from '@sa/features';

import OauthProviderView from './view';

export default connect(selectCrud('oauthProvider'), crudDispatch(oauthProviderActions))(OauthProviderView);
