import { ArrowRight, BriefcaseMedical, CheckCircle2, Hash, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BeneficiaryDocumentsPanel from '../../../components/common/BeneficiaryDocumentsPanel';
import api from '../../../lib/api';

const DetailItem = ({ label, value }) => (
  <div className="rounded-xl bg-white/70 border border-white p-4">
    <p className="text-xs text-gray-500 mb-1">{label}</p>
    <p className="text-base font-bold text-[#0b4f86]">{value || 'غير متوفر'}</p>
  </div>
);

const FamilyMemberDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [member, setMember] = useState(null);
  const [profile, setProfile] = useState(null);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    const fetchMember = async () => {
      try {
        const [memberResponse, listResponse] = await Promise.all([
          api.get(`/family-members/${id}`),
          api.get('/family-members'),
        ]);

        setProfile(listResponse.data.profile);
        setMember(memberResponse.data);
        setDocuments(memberResponse.data.documents || []);
      } catch (error) {
        console.log(error);
        setMember(null);
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [id]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center text-[#0b4f86] text-xl font-bold" dir="rtl">
        جاري تحميل بيانات الفرد...
      </div>
    );
  }

  if (!member) {
    return (
      <div className="h-full bg-gray-50 flex items-center justify-center p-6" dir="rtl">
        <div className="bg-white rounded-2xl shadow-md p-8 text-center max-w-md w-full">
          <h1 className="text-2xl font-bold text-[#0b4f86] mb-3">الفرد غير موجود</h1>
          <p className="text-gray-500 mb-6">تعذر العثور على بيانات هذا الفرد ضمن الأسرة.</p>
          <button
            onClick={() => navigate('/beneficiary/family-members')}
            className="bg-[#0b4f86] text-white px-6 py-3 rounded-xl font-bold"
          >
            العودة لأفراد الأسرة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-gray-50 overflow-y-auto" dir="rtl">
      <div className="bg-[#0b4f86] text-white px-6 py-8 text-center">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('/beneficiary/family-members')}
            className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20"
          >
            <ArrowRight size={18} />
            رجوع
          </button>

          <div>
            <h1 className="text-2xl md:text-4xl font-bold mb-2">{member.full_name}</h1>
            <div className="flex items-center justify-center gap-2 text-sm">
              <CheckCircle2 size={18} />
              <span>{member.status}</span>
            </div>
          </div>

          <div className="hidden md:block w-[88px]" />
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <section className="bg-[#eaf4fd] border border-[#bdd7f0] rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-[#78BCB4] px-6 py-4 flex items-center gap-3 text-white">
            <div className="bg-white/20 p-3 rounded-full">
              <User size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">{member.relation}</h2>
              <p className="text-sm opacity-90">
                تابع ضمن ملف {profile?.full_name || 'الأسرة'}
              </p>
            </div>
          </div>

          <div className="p-5 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <DetailItem label="الاسم الكامل" value={member.full_name} />
            <DetailItem label="درجة القرابة" value={member.relation} />
            <DetailItem label="رقم الهوية" value={member.identity_number} />
            <DetailItem label="العمر" value={member.age ? `${member.age} سنة` : ''} />
            <DetailItem label="الحالة الصحية" value={member.health_status} />
            <DetailItem label="حالة البيانات" value={member.status} />
          </div>
        </section>

        {member.has_special_case && (
          <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 flex items-center gap-3 text-amber-800">
            <BriefcaseMedical size={24} />
            <p className="font-bold">هذا الفرد لديه حالة خاصة تحتاج إلى متابعة.</p>
          </section>
        )}

        <BeneficiaryDocumentsPanel
          documents={documents}
          title="مستندات الفرد"
        />

        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
          <button
            onClick={() => navigate(`/beneficiary/family-registration/${member.id}`)}
            className="bg-[#0875d1] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#1769aa]"
          >
            تعديل بيانات الفرد
          </button>

          <button
            onClick={() => navigate('/beneficiary/family-members')}
            className="border border-[#0875d1] text-[#0875d1] bg-white px-8 py-3 rounded-xl font-bold hover:bg-blue-50"
          >
            عرض كل الأفراد
          </button>
        </div>
      </main>
    </div>
  );
};

export default FamilyMemberDetails;
