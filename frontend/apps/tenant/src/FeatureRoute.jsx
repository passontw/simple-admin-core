import { useFeatures } from './useFeatures';
import NoAccessPage from './pages/NoAccessPage';

const FeatureRoute = ({ feature, children }) => (useFeatures().some((item) => item.key === feature) ? children : <NoAccessPage />);

export default FeatureRoute;
