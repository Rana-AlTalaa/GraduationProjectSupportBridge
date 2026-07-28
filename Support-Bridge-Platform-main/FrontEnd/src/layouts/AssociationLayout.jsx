import PortalLayout from './PortalLayout';

const AssociationLayout = () => (
  <PortalLayout endpoint="/public/association-layout" homePath="/associations/dashboard" roleLabel="بوابة المؤسسة" notificationPath="/associations/notifications" />
);

export default AssociationLayout;