import { endpointApi } from '../apis/endpoint';
import { createCrudSagas } from './createCrudSagas';

export const endpointSagas = createCrudSagas('endpoint', endpointApi);
