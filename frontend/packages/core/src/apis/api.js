import { getServer } from './index';

export const apiApi = {
    list: () => getServer().api.list()
};
