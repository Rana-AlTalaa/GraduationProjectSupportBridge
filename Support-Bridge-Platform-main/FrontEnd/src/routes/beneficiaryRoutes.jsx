import { Route } from 'react-router-dom';
import BeneficiaryHomePage from '../pages/beneficiary/Home/BeneficiaryHomePage';
import CreateAccount from '../pages/beneficiary/CRAC/CreateAccount';
import UploadDocuments from '../pages/beneficiary/CRAC/UploadDocuments';
import UploadDocumentsMember from '../pages/beneficiary/CRAC/UploadDocumentsMember';
import FamilyRegistration from '../pages/beneficiary/CRAC/FamilyRegistration';
import ProfilePage from '../pages/beneficiary/Home/ProfilePage';
import FamilyMembers from '../pages/beneficiary/Home/FamilyMembers';
import FamilyMemberDetails from '../pages/beneficiary/Home/FamilyMemberDetails';
import AccountSettings from '../pages/beneficiary/Home/AccountSettings';
import AidHistory from '../pages/beneficiary/Home/AidHistory';
import AidHistoryDetails from '../pages/beneficiary/Home/AidHistoryDetails';
import FeedbackPage from '../pages/beneficiary/Home/FeedbackPage';
import RequestSuccess from '../pages/beneficiary/CRAC/RequestSuccess';

const BeneficiaryRoutes = () => (
  <>
    <Route path="/beneficiary/home" element={<BeneficiaryHomePage />} />
    <Route path="/beneficiary/create-account" element={<CreateAccount />} />
    <Route path="/beneficiary/upload-documents" element={<UploadDocuments />} />
    <Route path="/beneficiary/upload-documents-member" element={<UploadDocumentsMember />} />
    <Route path="/beneficiary/family-registration" element={<FamilyRegistration />} />
    <Route path="/beneficiary/family-registration/:id" element={<FamilyRegistration />} />
    <Route path="/beneficiary/profile" element={<ProfilePage />} />
    <Route path="/beneficiary/family-members" element={<FamilyMembers />} />
    <Route path="/beneficiary/family-member/:id" element={<FamilyMemberDetails />} />
    <Route path="/beneficiary/account-settings" element={<AccountSettings />} />
    <Route path="/beneficiary/aid-history" element={<AidHistory />} />
    <Route path="/beneficiary/aid-history/:itemId" element={<AidHistoryDetails />} />
    <Route path="/beneficiary/aid-history/:itemId/feedback" element={<FeedbackPage />} />
    <Route path="/beneficiary/feedback" element={<FeedbackPage />} />
    <Route path="/beneficiary/request-success" element={<RequestSuccess />} />
  </>
);

export default BeneficiaryRoutes;
