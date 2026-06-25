import React, { useEffect, useState } from 'react';
import { Loader2, MapPin, Phone, UserRound } from 'lucide-react';
import { useParams } from 'react-router-dom';

import BeneficiaryDocumentsPanel from '../../components/common/BeneficiaryDocumentsPanel';
import api from '../../lib/api';

const DetailItem = ({ label, value }) => (
  <div className="bg-[#E3EEEC] rounded-lg px-4 py-3">
    <p className="text-[#5B6B68] text-xs mb-1">{label}</p>
    <p className="text-[#063B36] font-bold text-sm break-words">{value || 'غير متوفر'}</p>
  </div>
);

const AssociationBeneficiaryDetailsPage = () => {
  const { id } = useParams();
  const [beneficiary, setBeneficiary] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBeneficiary = async () => {
      try {
        const response = await api.get(`/beneficiaries/${id}`);

        setBeneficiary(response.data);
        setDocuments(response.data.documents || []);
      } catch (error) {
        console.error('Failed to load beneficiary details', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBeneficiary();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-full flex items-center justify-center text-[#00695C]">
        <Loader2 className="animate-spin" size={36} />
      </div>
    );
  }

  if (!beneficiary) {
    return (
      <div className="min-h-full flex items-center justify-center text-[#00695C] font-bold">
        تعذر تحميل بيانات المستفيد.
      </div>
    );
  }

  const avatarUrl = beneficiary.user?.avatar_url || beneficiary.avatar_url;
  const initial = beneficiary.full_name?.trim()?.charAt(0) || '؟';

  return (
    <div className="min-h-full bg-[#F2F2F2] px-4 py-8 text-[#063B36]" dir="rtl">
      <div className="max-w-5xl mx-auto">
        <section className="bg-white border border-[#D1DEDB] rounded-[18px] overflow-hidden">
          <div className="bg-[#00695C] px-6 py-6 text-white">
            <h1 className="text-2xl md:text-3xl font-bold text-center">
              صفحة المستفيد
            </h1>
          </div>

          <div className="p-5 md:p-7">
            <div className="flex flex-col md:flex-row items-center gap-5 mb-7">
              <div className="w-28 h-28 rounded-full bg-[#D1DEDB] border border-[#B9CAC6] overflow-hidden flex items-center justify-center shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={beneficiary.full_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-4xl font-bold text-[#00695C]">{initial}</span>
                )}
              </div>

              <div className="text-center md:text-right">
                <h2 className="text-2xl font-bold text-black">{beneficiary.full_name}</h2>
                <p className="text-[#6B7280] mt-1">{beneficiary.national_id}</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-3 text-sm text-[#00695C]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={15} />
                    {beneficiary.geographic_location || beneficiary.address || 'غير متوفر'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone size={15} />
                    {beneficiary.phone || 'غير متوفر'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <UserRound size={15} />
                    {beneficiary.status || 'غير محدد'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <DetailItem label="عدد أفراد الأسرة" value={beneficiary.family_size} />
              <DetailItem label="الحالة الإنسانية" value={beneficiary.humanitarian_condition} />
              <DetailItem label="العنوان" value={beneficiary.address} />
              <DetailItem label="تاريخ الميلاد" value={beneficiary.date_of_birth} />
              <DetailItem label="الجنس" value={beneficiary.gender} />
              <DetailItem label="البريد الإلكتروني" value={beneficiary.user?.email} />
            </div>
          </div>
        </section>
      </div>

      <BeneficiaryDocumentsPanel documents={documents} />
    </div>
  );
};

export default AssociationBeneficiaryDetailsPage;
