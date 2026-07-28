import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  BriefcaseMedical,
  Pencil,
  X,
  Users
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import api from '../../../lib/api';

const FamilyMembers = () => {
  const navigate = useNavigate();

  // =========================
  // STATES
  // =========================
  const [loading, setLoading] = useState(true);

  const [profileData, setProfileData] = useState({
    full_name: '',
    is_verified: false,
    declared_family_size: 1,
    registered_family_members_count: 0,
    registered_household_size: 1,
    allowed_additional_members: 0,
    remaining_member_slots: 0,
    can_add_more_members: false,
  });

  const [statistics, setStatistics] = useState({
    total_members: 0,
    special_cases: 0,
  });

  const [members, setMembers] = useState([]);

  // =========================
  // GET DATA FROM BACKEND
  // =========================
  useEffect(() => {
    fetchFamilyMembers();
  }, []);

  const fetchFamilyMembers = async () => {
    try {
      setLoading(true);

      const response = await api.get('/family-members');
      const data = response.data;

      // ==================================
      // SAVE DATA
      // ==================================
      setProfileData(data.profile);
      setStatistics(data.statistics);
      setMembers(data.members);

    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // DELETE MEMBER
  // =========================
  const handleDelete = async (memberId) => {
    try {
      await api.delete(`/family-members/${memberId}`);
      await fetchFamilyMembers();

    } catch (error) {
      console.log(error);
    }
  };

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center text-[#005c4b] text-xl font-bold"
        dir="rtl"
      >
        جاري تحميل البيانات...
      </div>
    );
  }

  const addMemberDisabled = !profileData.can_add_more_members;

  return (
    <div className="bg-gray-50 min-h-screen font-sans" dir="rtl">

      {/* ========================= */}
      {/* HEADER */}
      {/* ========================= */}
      <div className="bg-[#005c4b] text-white pt-6 md:pt-8 pb-10 md:pb-12 px-6 text-center">

        <h1 className="text-2xl md:text-4xl font-bold mb-2 md:mb-3">
          {profileData.full_name}
        </h1>

        <div className="flex items-center justify-center gap-2 text-sm">
          <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />

          <span className="font-medium">
            {profileData.is_verified ? 'معتمد' : 'غير معتمد'}
          </span>
        </div>

      </div>

      {/* ========================= */}
      {/* TABS */}
      {/* ========================= */}
      <div className="bg-white shadow-sm mb-5 md:mb-8">

        <div className="max-w-4xl mx-auto flex">

          <button
            onClick={() => navigate('/beneficiary/profile')}
            className="flex-1 py-3 md:py-4 text-gray-500 font-bold text-base md:text-lg hover:text-[#005c4b] cursor-pointer"
          >
            البيانات الشخصية
          </button>

          <button
            onClick={() => navigate('/beneficiary/family-members')}
            className="flex-1 py-3 md:py-4 text-[#005c4b] font-bold text-base md:text-lg border-b-4 border-[#005c4b] cursor-pointer"
          >
            أفراد الأسرة
          </button>

        </div>

      </div>

      {/* ========================= */}
      {/* MAIN */}
      {/* ========================= */}
      <main className="max-w-4xl mx-auto px-3 md:px-4 pb-12 md:pb-20">

        {/* ========================= */}
        {/* STATISTICS */}
        {/* ========================= */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 mb-5 md:mb-8">

          {/* TOTAL MEMBERS */}
          <div className="col-span-2 bg-[#005c4b] text-white p-4 md:p-6 rounded-xl flex justify-between items-center shadow-lg overflow-hidden relative">

            <div className="absolute left-4 opacity-30">

              <Users className="w-20 h-20 md:w-32 md:h-32" />

            </div>

            <div className="z-10 text-right">

              <div className="text-3xl md:text-5xl font-bold mb-1 md:mb-2">
                {profileData.declared_family_size}
              </div>

              <div className="text-base md:text-2xl font-bold mb-1">
                إجمالي أفراد الأسرة
              </div>

              <div className="text-xs text-gray-300">
                تم التحديث مؤخراً
              </div>

            </div>

          </div>

          {/* SPECIAL CASES */}
          <div className="bg-[#005c4b] text-white p-3 md:p-6 rounded-xl flex flex-col items-center justify-center shadow-lg">

            <BriefcaseMedical
              className="w-8 h-8 md:w-12 md:h-12 mb-2 md:mb-4"
              strokeWidth={1.5}
            />

            <div className="text-3xl md:text-5xl font-bold mb-1 md:mb-2">
              {statistics.special_cases}
            </div>

            <div className="text-sm md:text-lg font-bold text-center">
              الحالات الخاصة
            </div>

          </div>

        </div>

        <div className="mb-5 md:mb-8 rounded-xl bg-white border border-[#A8D1CD] px-4 py-3 text-right text-sm text-[#005c4b] shadow-sm">
          {`تمت إضافة ${profileData.registered_family_members_count} من أصل ${profileData.allowed_additional_members} أفراد إضافيين. المتبقي ${profileData.remaining_member_slots}.`}
        </div>

        {/* ========================= */}
        {/* MEMBERS */}
        {/* ========================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">

          {members.map((member) => (
            <div
              key={member.id}
              className="bg-[#E6F2F1] rounded-xl overflow-hidden border border-[#A8D1CD] shadow-sm"
            >

              {/* HEADER */}
              <div className="bg-[#005c4b] text-white p-3 md:p-4 flex justify-between items-start">

                <div className="text-left">

                  <h3 className="font-bold text-base md:text-lg leading-tight">
                    {member.full_name}
                  </h3>

                  <span className="text-xs opacity-80 flex items-center">
                    {member.relation}
                  </span>

                </div>

                <div className="flex gap-2">

                  {/* EDIT */}
                  <Pencil
                    className="w-3.5 h-3.5 md:w-4 md:h-4 cursor-pointer hover:scale-110 transition-transform"
                    onClick={() =>
                      navigate(
                        `/beneficiary/family-registration/${member.id}`
                      )
                    }
                  />

                  {/* DELETE */}
                  <X
                    className="w-3.5 h-3.5 md:w-4 md:h-4 cursor-pointer hover:scale-110 transition-transform"
                    onClick={() => handleDelete(member.id)}
                  />

                </div>

              </div>

              {/* BODY */}
              <div className="p-3 md:p-4 text-right flex flex-col gap-1.5 md:gap-2">

                <div className="text-[#005c4b] font-medium text-sm md:text-base">
                  العمر: {member.age}
                </div>

                <div className="text-[#005c4b] font-medium text-sm md:text-base">
                  الحالة الصحية: {member.health_status}
                </div>

                <div className="mt-3 md:mt-4 flex justify-center">

                  <button
                    onClick={() => navigate(`/beneficiary/family-member/${member.id}`)}
                    className="bg-[#78BCB4] text-white text-xs px-4 md:px-6 py-1.5 md:py-2 rounded-lg hover:bg-[#62a9a1] transition"
                  >
                    عرض التفاصيل
                  </button>

                </div>

              </div>

            </div>
          ))}

        </div>

        <div className="mt-6 flex justify-center">
          <button
            onClick={() => {
              if (!addMemberDisabled) {
                navigate('/beneficiary/family-registration');
              }
            }}
            disabled={addMemberDisabled}
            className={`px-8 py-3 rounded-xl font-bold transition ${
              addMemberDisabled
                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                : 'bg-[#005c4b] text-white hover:bg-[#004b43]'
            }`}
          >
            إضافة فرد جديد
          </button>
        </div>

      </main>

    
     

    </div>
  );
};

export default FamilyMembers;
