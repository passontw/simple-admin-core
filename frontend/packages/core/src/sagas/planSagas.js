import { planApi } from '../apis/plan';
import { createCrudSagas } from './createCrudSagas';

export const planSagas = createCrudSagas('plan', planApi);
