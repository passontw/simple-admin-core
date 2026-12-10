import { oauthProviderApi } from '../apis/oauthProvider';
import { createCrudSagas } from './createCrudSagas';

export const oauthProviderSagas = createCrudSagas('oauthProvider', oauthProviderApi);
