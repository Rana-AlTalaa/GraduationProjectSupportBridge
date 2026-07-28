import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import JoinUs from './components/JoinUs';
import UserJourney from './components/UserJourney';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import VerificationPage from './pages/login/VerificationPage';
import PasswordRecovery from './pages/login/PasswordRecovery';
import ResetPasswordPage from './pages/login/ResetPasswordPage';
import PasswordRecoveryError from './pages/login/PasswordRecoveryError';
import OtpError from './pages/login/OtpError';
import CreateAccount from './pages/beneficiary/CRAC/CreateAccount';
import UploadDocuments from './pages/beneficiary/CRAC/UploadDocuments';
import UploadDocumentsMember from './pages/beneficiary/CRAC/UploadDocumentsMember';
import FamilyRegistration from './pages/beneficiary/CRAC/FamilyRegistration';
import BeneficiaryLayout from './layouts/BeneficiaryLayout';
import RequestSuccess from './pages/beneficiary/CRAC/RequestSuccess';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/login/LoginPage';
import ProfilePage from './pages/beneficiary/Home/ProfilePage';
import FamilyMembers from './pages/beneficiary/Home/FamilyMembers';
import FamilyMemberDetails from './pages/beneficiary/Home/FamilyMemberDetails';
import AccountSettings from './pages/beneficiary/Home/AccountSettings';
import AidHistory from './pages/beneficiary/Home/AidHistory';
import AidHistoryDetails from './pages/beneficiary/Home/AidHistoryDetails';
import FeedbackPage from './pages/beneficiary/Home/FeedbackPage';
import DelegateLayout from './layouts/DelegateLayout';
import DelegateDashboard from './pages/delegate/DelegateDashboard';
import NotificationsPage from './pages/delegate/NotificationsPage';
import LoginLayout from './layouts/LoginLayout';
import ReportIssuancePage from './pages/delegate/ReportIssuancePage';
import InstitutionDashboard from './pages/delegate/InstitutionDashboard';
import DelegateProfile from './pages/delegate/DelegateProfile';
import DelegateSettings from './pages/delegate/DelegateSettings';
import FollowedInstitution from './pages/delegate/followedInstitution';
import AssociationLayout from './layouts/AssociationLayout';

import OrgRegisterPage from './pages/associations/OrgRegisterPage';
import RequestStatusPage from './pages/associations/RequestStatusPage';
import DashboardPage from './pages/associations/DashboardPage';
import AssociationNotificationsPage from './pages/associations/AssociationNotificationsPage';
import CreateProjectPage from './pages/associations/CreateProjectPage';
import AssociationSettingsPage from './pages/associations/AssociationSettingsPage';
import AssociationProjectDetailsPage from './pages/associations/AssociationProjectDetailsPage';
import AssociationDelegateDetailsPage from './pages/associations/AssociationDelegateDetailsPage';
import AssociationBeneficiaryDetailsPage from './pages/associations/AssociationBeneficiaryDetailsPage';
import WaitingDelegatePage from './pages/associations/WaitingDelegatePage';
import AddDelegatePage from './pages/associations/AddDelegatePage';
import AidManagement from './pages/associations/AidManagement';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminBeneficiaries from './pages/admin/AdminBeneficiaries';
import AdminASO from './pages/admin/AdminASO';
import AdminDelegates from './pages/admin/AdminDelegates';
import AdminSettings from './pages/admin/AdminSettings';
import AdminAssociationDetails from './pages/admin/AdminAssociationDetails';
import AdminBeneficiaryDetails from './pages/admin/AdminBeneficiaryDetails';
import AdminDelegateDetails from './pages/admin/AdminDelegateDetails';
import AdminRejectedRequests from './pages/admin/AdminRejectedRequests';
import SelectBeneficiariesPage from './pages/associations/SelectBeneficiariesPage';
import ScannerPage from './pages/delegate/ScannerPage';
import QRScanner from './pages/delegate/QRScanner';
import BeneficiaryHomePage from './pages/beneficiary/Home/BeneficiaryHomePage';
import BeneficiaryReport from './pages/delegate/BeneficiaryReport';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <div className="min-h-screen font-sans">
              <Navbar />
              <Hero />
              <Features />
              <UserJourney />
              <JoinUs />
              <FAQ />
              <Footer />
            </div>
          }
        />

        <Route path="/contact" element={<ContactPage />} />
        
        <Route element={<LoginLayout />}>
          <Route path="/associations/login" element={<Navigate replace to="/login" />} />
          <Route path="/admin/login" element={<Navigate replace to="/login" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login/verify" element={<VerificationPage />} />
          <Route path="/login/delegate-verify" element={<VerificationPage />} />
          <Route path="/login/forgot-password" element={<PasswordRecovery />} />
          <Route path="/login/reset-password" element={<ResetPasswordPage />} />
          <Route path="/login/email-error" element={<PasswordRecoveryError />} />
          <Route path="/login/otp-error" element={<OtpError />} />
          <Route path="/login/delegate-otp-error" element={<OtpError />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['beneficiary']} />}>
          <Route path="/beneficiary/home" element={<BeneficiaryHomePage />} />
        </Route>
        <Route element={<BeneficiaryLayout />}>
          <Route path="/beneficiary/create-account" element={<CreateAccount />} />
          <Route path="/beneficiary/upload-documents" element={<UploadDocuments />} />
          <Route path="/beneficiary/upload-documents-member" element={<UploadDocumentsMember />} />
          <Route path="/beneficiary/family-registration" element={<FamilyRegistration />} />
          <Route path="/beneficiary/family-registration/:id" element={<FamilyRegistration />} />
          <Route path="/beneficiary/request-success" element={<RequestSuccess />} />
          <Route element={<ProtectedRoute allowedRoles={['beneficiary']} />}>
            <Route path="/beneficiary/profile" element={<ProfilePage />} />
            <Route path="/beneficiary/family-members" element={<FamilyMembers />} />
            <Route path="/beneficiary/family-member/:id" element={<FamilyMemberDetails />} />
            <Route path="/beneficiary/account-settings" element={<AccountSettings />} />
            <Route path="/beneficiary/aid-history" element={<AidHistory />} />
            <Route path="/beneficiary/aid-history/:itemId" element={<AidHistoryDetails />} />
            <Route path="/beneficiary/aid-history/:itemId/feedback" element={<FeedbackPage />} />
            <Route path="/beneficiary/feedback" element={<FeedbackPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['delegate', 'representative']} />}>
          <Route path="/delegate/dashboard" element={<DelegateDashboard />} />
          <Route element={<DelegateLayout />}>
            <Route path="/delegate/scanner" element={<QRScanner />} />
            <Route path="/delegate/scanner-result" element={<ScannerPage />} />
            <Route path="/delegate/notifications" element={<NotificationsPage />} />
            <Route path="/delegate/report" element={<ReportIssuancePage />} />
            <Route path="/delegate/institution" element={<InstitutionDashboard />} />
            <Route path="/delegate/profile" element={<DelegateProfile />} />
            <Route path="/delegate/settings" element={<DelegateSettings />} />
            <Route path="/delegate/followed-institution" element={<FollowedInstitution />} />
            <Route path="/delegate/beneficiary-report" element={<BeneficiaryReport />} />
            <Route path="/delegate/beneficiary-profile/:id" element={<AssociationBeneficiaryDetailsPage />} />
          </Route>
        </Route>

       
        <Route path="/associations/register" element={<OrgRegisterPage />} />
        <Route element={<ProtectedRoute allowedRoles={['association', 'institution_admin']} />}>
          <Route path="/associations/dashboard" element={<DashboardPage />} />
          <Route path="/associations/notifications" element={<AssociationNotificationsPage />} />
          <Route path="/associations/settings" element={<AssociationSettingsPage />} />
          <Route path="/associations/project/:id" element={<AssociationProjectDetailsPage />} />
          <Route path="/associations/delegate/:id" element={<AssociationDelegateDetailsPage />} />
          <Route element={<AssociationLayout />}>
            <Route path="/associations/select-beneficiaries" element={<SelectBeneficiariesPage />} />
            <Route path="/associations/request-status" element={<RequestStatusPage />} />
            <Route path="/associations/create-project" element={<CreateProjectPage />} />
            <Route path="/associations/project/:id/edit" element={<CreateProjectPage />} />
            <Route path="/associations/waiting-delegate" element={<WaitingDelegatePage />} />
            <Route path="/associations/add-delegate" element={<AddDelegatePage />} />
            <Route path="/associations/aid-management" element={<AidManagement />} />
            <Route path="/associations/beneficiary-profile/:id" element={<AssociationBeneficiaryDetailsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin', 'platform_admin']} redirectTo="/login" />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/beneficiaries" element={<AdminBeneficiaries />} />
            <Route path="/admin/associations" element={<AdminASO />} />
            <Route path="/admin/rejected-requests" element={<AdminRejectedRequests />} />
            <Route path="/admin/delegates" element={<AdminDelegates />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/admin/beneficiaries/:id" element={<AdminBeneficiaryDetails />} />
            <Route path="/admin/associations/:id" element={<AdminAssociationDetails />} />
            <Route path="/admin/delegates/:id" element={<AdminDelegateDetails />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
