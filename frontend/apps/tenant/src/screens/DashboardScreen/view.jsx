import { DashboardScreen } from '@sa/features';

import { useFeatures } from '../../components/useFeatures';

const DashboardView = () => <DashboardScreen links={useFeatures()} note="快捷導航只列出目前套餐授權的功能。" />;

export default DashboardView;
