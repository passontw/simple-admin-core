import { connect } from 'react-redux';
import { loadDashboard } from '@sa/core';

import DashboardView from './view';

export default connect(null, { onLoad: loadDashboard })(DashboardView);
