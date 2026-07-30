import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import JoinUs from './components/JoinUs';
import UserJourney from './components/UserJourney';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
const VerificationPage = lazy(() => import('./pages/login/VerificationPage'));
const PasswordRecovery = lazy(() => import('./pages/login/PasswordRecovery'));
const ResetPasswordPage = lazy(() => import('./pages/login/ResetPasswordPage'));
const PasswordRecoveryError = lazy(() => import('./pages/login/PasswordRecoveryError'));
const OtpError = lazy(() => import('./pages/login/OtpError'));
const CreateAccount = lazy(() => import('./pages/beneficiary/CRAC/CreateAccount'));
const UploadDocuments = lazy(() => import('./pages/beneficiary/CRAC/UploadDocuments'));
const UploadDocumentsMember = lazy(() => import('./pages/beneficiary/CRAC/UploadDocumentsMember'));
const FamilyRegistration = lazy(() => import('./pages/beneficiary/CRAC/FamilyRegistration'));
const BeneficiaryLayout = lazy(() => import('./layouts/BeneficiaryLayout'));
const RequestSuccess = lazy(() => import('./pages/beneficiary/CRAC/RequestSuccess'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LoginPage = lazy(() => import('./pages/login/LoginPage'));
const ChangeInitialPasswordPage = lazy(() => import('./pages/login/ChangeInitialPasswordPage'));
const ProfilePage = lazy(() => import('./pages/beneficiary/Home/ProfilePage'));
const FamilyMembers = lazy(() => import('./pages/beneficiary/Home/FamilyMembers'));
const FamilyMemberDetails = lazy(() => import('./pages/beneficiary/Home/FamilyMemberDetails'));
const AccountSettings = lazy(() => import('./pages/beneficiary/Home/AccountSettings'));
const AidHistory = lazy(() => import('./pages/beneficiary/Home/AidHistory'));
const AidHistoryDetails = lazy(() => import('./pages/beneficiary/Home/AidHistoryDetails'));
const FeedbackPage = lazy(() => import('./pages/beneficiary/Home/FeedbackPage'));
const DelegateLayout = lazy(() => import('./layouts/DelegateLayout'));
const DelegateDashboard = lazy(() => import('./pages/delegate/DelegateDashboard'));
const DelegateBeneficiariesPage = lazy(() => import('./pages/delegate/DelegateBeneficiariesPage'));
const DelegateProjectsPage = lazy(() => import('./pages/delegate/DelegateProjectsPage'));
const DelegateProjectBeneficiariesPage = lazy(() => import('./pages/delegate/DelegateProjectBeneficiariesPage'));
const DelegateMessagesPage = lazy(() => import('./pages/delegate/NotificationsPage'));
const LoginLayout = lazy(() => import('./layouts/LoginLayout'));
const ReportIssuancePage = lazy(() => import('./pages/delegate/ReportIssuancePage'));
const InstitutionDashboard = lazy(() => import('./pages/delegate/InstitutionDashboard'));
const DelegateProfile = lazy(() => import('./pages/delegate/DelegateProfile'));
const DelegateSettings = lazy(() => import('./pages/delegate/DelegateSettings'));
const FollowedInstitution = lazy(() => import('./pages/delegate/followedInstitution'));
const AssociationLayout = lazy(() => import('./layouts/AssociationLayout'));

const OrgRegisterPage = lazy(() => import('./pages/associations/OrgRegisterPage'));
const RequestStatusPage = lazy(() => import('./pages/associations/RequestStatusPage'));
const DashboardPage = lazy(() => import('./pages/associations/DashboardPage'));
const AssociationMessagesPage = lazy(() => import('./pages/associations/AssociationNotificationsPage'));
const CreateProjectPage = lazy(() => import('./pages/associations/CreateProjectPage'));
const AssociationSettingsPage = lazy(() => import('./pages/associations/AssociationSettingsPage'));
const AssociationProjectDetailsPage = lazy(() => import('./pages/associations/AssociationProjectDetailsPage'));
const AssociationDelegateDetailsPage = lazy(() => import('./pages/associations/AssociationDelegateDetailsPage'));
const AssociationBeneficiaryDetailsPage = lazy(() => import('./pages/associations/AssociationBeneficiaryDetailsPage'));
const WaitingDelegatePage = lazy(() => import('./pages/associations/WaitingDelegatePage'));
const AddDelegatePage = lazy(() => import('./pages/associations/AddDelegatePage'));
const AidManagement = lazy(() => import('./pages/associations/AidManagement'));
const AssociationDelegatesPage = lazy(() => import('./pages/associations/AssociationDelegatesPage'));
const AssociationProjectsPage = lazy(() => import('./pages/associations/AssociationProjectsPage'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminBeneficiaries = lazy(() => import('./pages/admin/AdminBeneficiaries'));
const AdminASO = lazy(() => import('./pages/admin/AdminASO'));
const AdminDelegates = lazy(() => import('./pages/admin/AdminDelegates'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminAssociationDetails = lazy(() => import('./pages/admin/AdminAssociationDetails'));
const AdminBeneficiaryDetails = lazy(() => import('./pages/admin/AdminBeneficiaryDetails'));
const AdminDelegateDetails = lazy(() => import('./pages/admin/AdminDelegateDetails'));
const AdminRejectedRequests = lazy(() => import('./pages/admin/AdminRejectedRequests'));
const SelectBeneficiariesPage = lazy(() => import('./pages/associations/SelectBeneficiariesPage'));
const ScannerPage = lazy(() => import('./pages/delegate/ScannerPage'));
const QRScanner = lazy(() => import('./pages/delegate/QRScanner'));
const BeneficiaryHomePage = lazy(() => import('./pages/beneficiary/Home/BeneficiaryHomePage'));
const BeneficiaryReport = lazy(() => import('./pages/delegate/BeneficiaryReport'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const NotificationsCenterPage = lazy(() => import('./pages/notifications/NotificationsCenterPage'));
const AccessDeniedPage = lazy(() => import('./pages/AccessDeniedPage'));
const AdminSupportRequests = lazy(() => import('./pages/admin/AdminSupportRequests'));
import ProtectedRoute from './components/common/ProtectedRoute';
import PageState from './components/common/PageState';
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageState title="جاري تحميل الصفحة..." compact />}>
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
        <Route path="/access-denied" element={<AccessDeniedPage />} />
        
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

        <Route element={<ProtectedRoute allowedRoles={['representative']} />}>
          <Route path="/login/change-initial-password" element={<ChangeInitialPasswordPage />} />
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
          <Route element={<ProtectedRoute allowedRoles={['representative']} />}>
          <Route path="/login/change-initial-password" element={<ChangeInitialPasswordPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['beneficiary']} />}>
            <Route path="/beneficiary/profile" element={<ProfilePage />} />
            <Route path="/beneficiary/family-members" element={<FamilyMembers />} />
            <Route path="/beneficiary/family-member/:id" element={<FamilyMemberDetails />} />
            <Route path="/beneficiary/account-settings" element={<AccountSettings />} />
            <Route path="/beneficiary/aid-history" element={<AidHistory />} />
            <Route path="/beneficiary/aid-history/:itemId" element={<AidHistoryDetails />} />
            <Route path="/beneficiary/aid-history/:itemId/feedback" element={<FeedbackPage />} />
            <Route path="/beneficiary/feedback" element={<FeedbackPage />} />
            <Route path="/beneficiary/notifications" element={<NotificationsCenterPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['delegate', 'representative']} />}>
          <Route element={<DelegateLayout />}>
            <Route path="/delegate/dashboard" element={<DelegateDashboard />} />
            <Route path="/delegate/beneficiaries" element={<DelegateBeneficiariesPage />} />
            <Route path="/delegate/projects" element={<DelegateProjectsPage />} />
            <Route path="/delegate/project/:id/beneficiaries" element={<DelegateProjectBeneficiariesPage />} />
            <Route path="/delegate/scanner" element={<QRScanner />} />
            <Route path="/delegate/scanner-result" element={<ScannerPage />} />
            <Route path="/delegate/notifications" element={<NotificationsCenterPage />} />
            <Route path="/delegate/messages" element={<DelegateMessagesPage />} />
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
          <Route element={<AssociationLayout />}>
            <Route path="/associations/dashboard" element={<DashboardPage />} />
            <Route path="/associations/notifications" element={<NotificationsCenterPage />} />
            <Route path="/associations/messages" element={<AssociationMessagesPage />} />
            <Route path="/associations/settings" element={<AssociationSettingsPage />} />
            <Route path="/associations/projects" element={<AssociationProjectsPage />} />
            <Route path="/associations/aid-management" element={<AidManagement />} />
            <Route path="/associations/delegates" element={<AssociationDelegatesPage />} />
            <Route path="/associations/add-delegate" element={<AddDelegatePage />} />
            <Route path="/associations/project/:id" element={<AssociationProjectDetailsPage />} />
            <Route path="/associations/project/:id/edit" element={<CreateProjectPage />} />
            <Route path="/associations/delegate/:id" element={<AssociationDelegateDetailsPage />} />
            <Route path="/associations/select-beneficiaries" element={<SelectBeneficiariesPage />} />
            <Route path="/associations/request-status" element={<RequestStatusPage />} />
            <Route path="/associations/create-project" element={<CreateProjectPage />} />
            <Route path="/associations/waiting-delegate" element={<WaitingDelegatePage />} />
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
            <Route path="/admin/notifications" element={<NotificationsCenterPage />} />
            <Route path="/admin/support-requests" element={<AdminSupportRequests />} />
            <Route path="/admin/beneficiaries/:id" element={<AdminBeneficiaryDetails />} />
            <Route path="/admin/associations/:id" element={<AdminAssociationDetails />} />
            <Route path="/admin/delegates/:id" element={<AdminDelegateDetails />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
