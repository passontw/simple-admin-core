import { menuApi } from '../apis/menu';
import { createCrudSagas } from './createCrudSagas';

export const menuSagas = createCrudSagas('menu', menuApi);
