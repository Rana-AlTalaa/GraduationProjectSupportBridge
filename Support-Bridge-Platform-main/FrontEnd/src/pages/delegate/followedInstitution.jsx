import React, { useState, useEffect } from 'react';
import { CheckCircle2, MapPin } from 'lucide-react';
import { Outlet, useNavigate } from 'react-router-dom';
import api from '../../lib/api';

const FollowedInstitution = () => {
  const [activeTab, setActiveTab] = useState('institution');
  const navigate = useNavigate();

  // =========================
  // Dynamic Data From API
  // =========================
  const [institutionData, setInstitutionData] = useState({
    delegateName: '',
    approved: false,

    institution: {
      name: '',
      location: '',
      approvedAt: '',
      logo: '',
    },
  });

  // =========================
  // Fetch API
  // =========================
  useEffect(() => {

    const fetchInstitution = async () => {
      try {
        const response = await api.get('/representative/institution');
        const data = response.data;

        setInstitutionData(data);
      } catch (error) {
        console.log('Error fetching institution:', error);

        setInstitutionData((prev) => prev);
      }
    };

    fetchInstitution();
  }, []);

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#F3F3F3] flex flex-col overflow-hidden"
    >

      {/* Hero Section */}
      <section className="bg-[#006354] text-white flex flex-col items-center justify-center pt-10 pb-12">

        <h2 className="text-[26px] md:text-[34px] font-light mb-3">
          {institutionData.delegateName}
        </h2>

        <div className="flex items-center gap-2 text-[16px]">

          <CheckCircle2
            size={18}
            className="text-white"
            fill="white"
          />

          <span className="font-semibold">
            {institutionData.approved ? 'معتمد' : 'غير معتمد'}
          </span>

        </div>

      </section>

      {/* Tabs */}
      <nav className="bg-white shadow-sm">

        <div className="flex justify-center items-center">

          {/* Personal */}
          <button
            className="cursor-pointer"
            onClick={() => navigate("/delegate/profile")}
          >
            البيانات الشخصية
          </button>

          {/* Institution */}
          <button
            onClick={() => setActiveTab('institution')}
            className={`relative px-8 py-4 text-[16px] font-bold transition-all cursor-pointer ${
              activeTab === 'institution'
                ? 'text-[#006354]'
                : 'text-gray-400'
            }`}
          >
            المؤسسة المتبعة

            {activeTab === 'institution' && (
              <span className="absolute bottom-0 right-0 left-0 mx-auto w-[70%] h-[4px] rounded-full bg-[#006354]" />
            )}

          </button>

        </div>

      </nav>

      {/* Main */}
      <main className="flex-1 px-4 py-8">

        {activeTab === 'institution' && (

          <div className="max-w-[620px] mx-auto rounded-[22px] overflow-hidden flex bg-[#D9E3E2] shadow-sm">

            {/* Logo Side */}
            <div className="w-[170px] bg-[#4B9188] flex items-center justify-center">

              <div className="w-[110px] h-[110px] rounded-full overflow-hidden flex items-center justify-center bg-white">

                <img
                  src={institutionData.institution.logo}
                  alt="logo"
                  className="w-full h-full object-contain"
                />

              </div>

            </div>

            {/* Content Side */}
            <div className="flex-1 p-6 flex flex-col justify-center text-right">

              {/* Institution Name */}
              <h3 className="text-[24px] font-medium text-black mb-4 leading-relaxed">
                {institutionData.institution.name}
              </h3>

              {/* Location */}
              <div className="flex items-center justify-start gap-2 text-black mb-8 text-left">

                <MapPin size={20} className="text-[#006354]" />

                <span className="text-[18px] font-medium">
                  {institutionData.institution.location}
                </span>

              </div>

              {/* Accreditation Date */}
              <p className="text-[#D88400] text-[18px] font-medium text-left">
                تم الإعتماد بتاريخ {institutionData.institution.approvedAt}
              </p>

            </div>

          </div>

        )}

        {activeTab === 'personal' && (
          <div className="text-center mt-16 text-gray-400 text-lg">
            هنا تظهر البيانات الشخصية...
          </div>
        )}

      </main>

      {/* Footer */}
      <footer></footer>

    </div>
  );
};

export default FollowedInstitution;
