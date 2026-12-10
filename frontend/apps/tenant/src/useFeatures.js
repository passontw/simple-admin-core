import { useSelector } from 'react-redux';

import { authorizedFeatures } from './nav';

export const useUser = () => useSelector((state) => state.auth.session.user);

export const useFeatures = () => authorizedFeatures(useUser());
