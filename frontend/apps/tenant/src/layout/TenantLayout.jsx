import { MainLayout } from '@sa/features';

import { useUser } from '../components/useFeatures';
import { navItemsFor } from '../menu-items';

const TenantLayout = () => <MainLayout navItems={navItemsFor(useUser())} />;

export default TenantLayout;
