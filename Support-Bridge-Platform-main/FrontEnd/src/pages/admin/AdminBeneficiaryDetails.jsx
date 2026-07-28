import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useParams } from 'react-router-dom';

import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminTopNav from '../../components/admin/AdminTopNav';
import BeneficiaryDocumentsPanel from '../../components/common/BeneficiaryDocumentsPanel';
import api from '../../lib/api';
import PageState from '../../components/common/PageState';
import EntityStatusControl from '../../components/admin/EntityStatusControl';

const AdminBeneficiaryDetails = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { id } = useParams();

  const [beneficiary, setBeneficiary] = useState(null);

  const [familyMembers, setFamilyMembers] = useState([]);

  const [assistanceHistory, setAssistanceHistory] = useState([]);

  const [documents, setDocuments] = useState([]);
  const [updatingDocumentId, setUpdatingDocumentId] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState('');

  // loading
  const [loading, setLoading] = useState(true);

  const beneficiaryImage = beneficiary?.avatar_url || beneficiary?.image;
  const beneficiaryInitial = beneficiary?.name?.trim()?.charAt(0) || '؟';

  useEffect(() => {
    const fetchBeneficiaryDetails = async () => {
      try {

        const response = await api.get(`/admin/beneficiaries/${id}`);
        setBeneficiary(response.data.beneficiary);
        setFamilyMembers(response.data.familyMembers);
        setAssistanceHistory(response.data.assistanceHistory);
        setDocuments(response.data.documents || []);

      } catch (error) {
        console.log('ERROR =>', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBeneficiaryDetails();
  }, [id]);

  const updateDocumentStatus = async (documentId, status) => {
    try {
      setUpdatingDocumentId(documentId);
      const response = await api.patch(`/admin/documents/${documentId}/status`, { status });

      setDocuments((current) =>
        current.map((document) =>
          document.id === documentId ? response.data : document
        )
      );
    } catch (error) {
      console.error('Failed to update document status', error);
    } finally {
      setUpdatingDocumentId(null);
    }
  };

  const updateBeneficiaryStatus = async (status) => {
    try {
      setUpdatingStatus(true);
      setStatusError('');
      const response = await api.patch('/beneficiaries/' + id + '/status', { status });
      setBeneficiary((current) => ({
        ...current,
        raw_status: response.data.status,
        status: {
          ngo_verified: 'موثق من المؤسسة',
          platform_verified: 'معتمد',
          rejected: 'مرفوض',
          suspended: 'موقوف',
        }[response.data.status] || response.data.status,
      }));
    } catch (error) {
      setStatusError(error.response?.data?.message || 'تعذر تحديث حالة المستفيد.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return <PageState title="جاري تحميل التفاصيل..." />;
  }

  return (
    <div
      className="flex h-screen bg-[#ECECEC] overflow-hidden font-sans"
      dir="rtl"
    >
      {/* Sidebar */}
      <AdminSidebar
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top Nav */}
        <AdminTopNav onMenuClick={() => setSidebarOpen(true)} />

        {/* Content */}
        <main className="flex-1 overflow-y-auto px-5 md:px-8 py-6">

          {/* Profile */}
          <div className="flex items-center justify-center gap-6 mb-8">

            {/* Image */}
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden bg-white shadow-sm shrink-0 flex items-center justify-center border border-gray-200">
              {beneficiaryImage ? (
                <img
                  src={beneficiaryImage}
                  alt={beneficiary?.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl font-bold text-[#0b4f86]">
                  {beneficiaryInitial}
                </span>
              )}
            </div>

            {/* Info */}
            <div className="text-right">
              <h2 className="text-[20px] md:text-[24px] font-bold text-black mb-1">
                {beneficiary?.name}
              </h2>

              <p className="text-[#9A9A9A] text-[14px] md:text-[16px] mb-2">
                {beneficiary?.type}
              </p>

              <div className="flex flex-row-reverse items-center justify-end gap-1 text-[#8C8C8C] text-[13px] md:text-[14px]">
                <span>{beneficiary?.address}</span>
                <MapPin size={15} />
              </div>

              <EntityStatusControl
                value={beneficiary?.raw_status || ''}
                saving={updatingStatus}
                onSave={updateBeneficiaryStatus}
                options={[
                  { value: 'ngo_verified', label: 'موثق من المؤسسة' },
                  { value: 'platform_verified', label: 'معتمد' },
                  { value: 'rejected', label: 'مرفوض' },
                  { value: 'suspended', label: 'موقوف' },
                ]}
              />
              {statusError && <p className="mt-2 text-xs text-red-600">{statusError}</p>}
            </div>

          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 max-w-5xl mx-auto">

            
            <div className="bg-white rounded-[22px] overflow-hidden border border-[#6b7f93]">

              {/* Header */}
              <div className="bg-[#aec5da] py-3 text-center">
                <h3 className="font-bold text-[18px] text-black">
                  تاريخ المساعدات
                </h3>
              </div>

              {/* Body */}
              <div className="max-h-[370px] overflow-y-auto">

                {assistanceHistory.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`
                      flex items-center justify-between
                      px-4 py-3 border-b border-[#D5D5D5]
                      ${idx % 2 === 0 ? 'bg-[#e6eff8]' : 'bg-white'}
                    `}
                  >

                    
                    <div className="text-right">
                      <p className="font-bold text-[#0b4f86] text-[17px]">
                        {item.title}
                      </p>

                      <p className="text-[#8A8A8A] text-[13px]">
                        {item.provider}
                      </p>
                    </div>

                    
                    <div className="text-left min-w-[130px]">
                      <span
                        className={`font-bold text-[15px] ${
                          item.type === 'success'
                            ? 'text-[#32C36C]'
                            : 'text-[#F59E0B]'
                        }`}
                      >
                        {item.status}
                      </span>

                      <span className="text-[#7A7A7A] text-[13px]">
                        {' '}
                        - {item.date}
                      </span>
                    </div>

                  </div>
                ))}

              </div>
            </div>

            
            <div className="bg-white rounded-[22px] overflow-hidden border border-[#6b7f93] h-fit">

              {/* Header */}
              <div className="bg-[#aec5da] py-3 text-center">
                <h3 className="font-bold text-[18px] text-black">
                  أفراد الأسرة
                </h3>
              </div>

              {/* Body */}
              <div className="max-h-[370px] overflow-y-auto">

                {familyMembers.map((member, idx) => (
                  <div
                    key={member.id}
                    className={`
                      px-4 py-3 border-b border-[#D5D5D5]
                      ${idx % 2 === 0 ? 'bg-[#e6eff8]' : 'bg-white'}
                    `}
                  >

                    <div className="flex items-center justify-between mb-1 text-[#7C7C7C] text-[12px]">
                      <span>{member.role}</span>
                      <span>{member.subRole}</span>
                    </div>

                    <p className="font-bold text-[#0b4f86] text-[16px] text-right">
                      {member.name}
                    </p>

                    <p className="text-[#8A8A8A] text-[12px] text-right mt-1">
                      {member.nationalId} - {member.birthDate} - {member.healthStatus}
                    </p>

                  </div>
                ))}

              </div>
            </div>

          </div>

          <BeneficiaryDocumentsPanel
            documents={documents}
            showReviewActions
            updatingDocumentId={updatingDocumentId}
            onStatusChange={updateDocumentStatus}
          />

        </main>

        {/* Footer */}
        <footer className="bg-[#0b4f86] text-white py-3 text-center text-[15px]">
          بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى مراحل معايير الخصوصية
        </footer>

      </div>
    </div>
  );
};

export default AdminBeneficiaryDetails;
