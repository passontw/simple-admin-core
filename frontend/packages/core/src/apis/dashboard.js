import { getServer } from './index';

export const dashboardApi = {
    get: () => getServer().dashboard.get()
};
