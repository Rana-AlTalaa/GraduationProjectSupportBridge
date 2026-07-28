import PortalLayout from './PortalLayout';

const BeneficiaryLayout = () => (
  <PortalLayout endpoint="/public/beneficiary-layout" homePath="/beneficiary/home" roleLabel="بوابة المستفيد" notificationPath="/beneficiary/notifications" />
);

export default BeneficiaryLayout;