import { useSelector } from 'react-redux';

import { authorizedFeatures } from '../menu-items';

export const useUser = () => useSelector((state) => state.auth.session.user);

export const useFeatures = () => authorizedFeatures(useUser());
