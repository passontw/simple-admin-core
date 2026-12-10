import { DashboardView } from '@sa/features';

import { useFeatures } from '../useFeatures';

const DashboardPage = () => <DashboardView links={useFeatures()} note="快捷導航只列出目前套餐授權的功能。" />;

export default DashboardPage;
