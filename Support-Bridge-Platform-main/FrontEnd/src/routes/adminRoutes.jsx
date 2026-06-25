import { Route } from 'react-router-dom';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminBeneficiaries from '../pages/admin/AdminBeneficiaries';
import AdminASO from '../pages/admin/AdminASO';
import AdminDelegates from '../pages/admin/AdminDelegates';
import AdminSettings from '../pages/admin/AdminSettings';
import AdminAssociationDetails from '../pages/admin/AdminAssociationDetails';
import AdminBeneficiaryDetails from '../pages/admin/AdminBeneficiaryDetails';
import AdminDelegateDetails from '../pages/admin/AdminDelegateDetails';
import AdminRejectedRequests from '../pages/admin/AdminRejectedRequests';

const AdminRoutes = () => (
  <>
    <Route path="/admin/dashboard" element={<AdminDashboard />} />
    <Route path="/admin/beneficiaries" element={<AdminBeneficiaries />} />
    <Route path="/admin/associations" element={<AdminASO />} />
    <Route path="/admin/rejected-requests" element={<AdminRejectedRequests />} />
    <Route path="/admin/delegates" element={<AdminDelegates />} />
    <Route path="/admin/settings" element={<AdminSettings />} />
    <Route path="/admin/beneficiaries/:id" element={<AdminBeneficiaryDetails />} />
    <Route path="/admin/associations/:id" element={<AdminAssociationDetails />} />
    <Route path="/admin/delegates/:id" element={<AdminDelegateDetails />} />
  </>
);

export default AdminRoutes;
