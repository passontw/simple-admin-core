import { AppShell } from '@sa/features';

import { navItemsFor } from './nav';
import { useUser } from './useFeatures';

const TenantShell = () => <AppShell navItems={navItemsFor(useUser())} />;

export default TenantShell;
