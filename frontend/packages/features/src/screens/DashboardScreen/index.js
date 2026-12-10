import { connect } from 'react-redux';
import { loadDashboard } from '@sa/core';

import DashboardView from './view';

export default connect(({ dashboard }) => ({ version: dashboard.version }), { onLoad: loadDashboard })(DashboardView);
