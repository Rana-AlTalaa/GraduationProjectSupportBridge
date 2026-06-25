import { Route } from 'react-router-dom';
import DelegateDashboard from '../pages/delegate/DelegateDashboard';
import QRScanner from '../pages/delegate/QRScanner';
import ScannerPage from '../pages/delegate/ScannerPage';
import NotificationsPage from '../pages/delegate/NotificationsPage';
import ReportIssuancePage from '../pages/delegate/ReportIssuancePage';
import InstitutionDashboard from '../pages/delegate/InstitutionDashboard';
import DelegateProfile from '../pages/delegate/DelegateProfile';
import DelegateSettings from '../pages/delegate/DelegateSettings';
import FollowedInstitution from '../pages/delegate/followedInstitution';
import BeneficiaryReport from '../pages/delegate/BeneficiaryReport';

const DelegateRoutes = () => (
  <>
    <Route path="/delegate/dashboard" element={<DelegateDashboard />} />
    <Route path="/delegate/scanner" element={<QRScanner />} />
    <Route path="/delegate/scanner-result" element={<ScannerPage />} />
    <Route path="/delegate/notifications" element={<NotificationsPage />} />
    <Route path="/delegate/report" element={<ReportIssuancePage />} />
    <Route path="/delegate/institution" element={<InstitutionDashboard />} />
    <Route path="/delegate/profile" element={<DelegateProfile />} />
    <Route path="/delegate/settings" element={<DelegateSettings />} />
    <Route path="/delegate/followed-institution" element={<FollowedInstitution />} />
    <Route path="/delegate/beneficiary-report" element={<BeneficiaryReport />} />
  </>
);

export default DelegateRoutes;
