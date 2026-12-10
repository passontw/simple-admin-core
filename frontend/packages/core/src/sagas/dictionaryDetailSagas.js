import { dictionaryDetailApi } from '../apis/dictionaryDetail';
import { createCrudSagas } from './createCrudSagas';

export const dictionaryDetailSagas = createCrudSagas('dictionaryDetail', dictionaryDetailApi);
