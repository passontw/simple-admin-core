import { useFeatures } from './useFeatures';
import NoAccessScreen from '../screens/NoAccessScreen';

const FeatureRoute = ({ feature, children }) => (useFeatures().some((item) => item.key === feature) ? children : <NoAccessScreen />);

export default FeatureRoute;
