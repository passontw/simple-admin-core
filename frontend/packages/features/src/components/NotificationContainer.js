import { connect } from 'react-redux';
import { closeNotification } from '@sa/core';
import { Notification } from '@sa/ui';

export default connect((state) => ({ notification: state.notification }), { onClose: closeNotification })(Notification);
