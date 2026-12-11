import { useMatches } from 'react-router';
import { MainLayout } from '@sa/features';

import { useUser } from '../components/useFeatures';
import { authorizedFeatures, navItemsFor, NO_ACCESS_TITLE } from '../menu-items';

const TenantLayout = () => {
    const user = useUser();
    const feature = useMatches().at(-1)?.handle?.feature;
    const denied = feature && !authorizedFeatures(user).some((item) => item.key === feature);

    return <MainLayout navItems={navItemsFor(user)} documentTitle={denied ? NO_ACCESS_TITLE : undefined} />;
};

export default TenantLayout;
