import types, { CRUD_DOMAINS } from '../constants/actionTypes';

/**
 * 清單領域的 action creators。
 * create({ values }) / update({ values, message }) / remove({ ids }) 皆可帶 onSuccess、onError。
 */
export const createCrudActions = (key) => {
    const creator = (operation) => (payload) => ({ type: types[`${CRUD_DOMAINS[key]}_${operation}`], payload });
    return {
        list: creator('LIST'),
        loadOptions: creator('OPTIONS'),
        create: creator('CREATE'),
        update: creator('UPDATE'),
        remove: creator('REMOVE'),
        reset: creator('RESET')
    };
};
