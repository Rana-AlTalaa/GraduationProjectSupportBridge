import PortalLayout from './PortalLayout';

const DelegateLayout = () => (
  <PortalLayout endpoint="/public/delegate-layout" homePath="/delegate/dashboard" roleLabel="بوابة المندوب" notificationPath="/delegate/notifications" />
);

export default DelegateLayout;