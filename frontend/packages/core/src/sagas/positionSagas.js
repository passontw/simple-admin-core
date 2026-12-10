import { positionApi } from '../apis/position';
import { createCrudSagas } from './createCrudSagas';

export const positionSagas = createCrudSagas('position', positionApi);
