import dashboard from './dashboard';
import { FEATURES, systemGroup } from './system';

export { dashboard as DASHBOARD, FEATURES };

/** 只有平台端提供的功能網址，在租戶端一律視為未授權 */
export const PLATFORM_ONLY_PATHS = ['/menu', '/api', '/dictionary', '/dictionary/:dictionaryId', '/oauth', '/token', '/tenant', '/plan'];

export const NO_ACCESS_TITLE = '未開通的功能';

export const authorizedFeatures = (user) => FEATURES.filter((feature) => user.features?.includes(feature.key));

export const navItemsFor = (user) => {
    const features = authorizedFeatures(user);
    return features.length ? [dashboard, systemGroup(features)] : [dashboard];
};
