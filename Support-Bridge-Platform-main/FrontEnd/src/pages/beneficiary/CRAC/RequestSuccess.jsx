import {
  Check,
  Share2,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getSession } from '../../../lib/auth';

const RequestSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = getSession();
  const [defaultRequestData] = useState(() => ({
    requestNumber: `SB-${Date.now().toString().slice(-8)}`,
    requestStatus: 'قيد المراجعة',
    beneficiaryName: user?.name || 'المستفيد',
    createdAt: new Date().toISOString().slice(0, 10),
  }));

  

  const requestData = {
    ...defaultRequestData,
    ...location.state,
  };

  return (
    <div
      className="min-h-screen flex flex-col font-sans bg-[#eff6fc] text-right"
      dir="rtl"
      style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap');
      `}</style>

      {/* Watermark */}
      <div className="fixed inset-0 pointer-events-none opacity-5 flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#0b4f86"
          strokeWidth="0.5"
          className="w-[400px] h-[400px] md:w-[800px] md:h-[800px]"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      </div>

      {/* Main */}
      <main className="relative z-10 flex-grow flex flex-col items-center justify-center px-4 py-8 md:py-12 text-center max-w-4xl mx-auto space-y-6 md:space-y-10 w-full">

        {/* Success Icon */}
        <div className="w-20 h-20 md:w-32 md:h-32 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-white">
          <Check
            size={40}
            strokeWidth={2.5}
            className="md:w-16 md:h-16 text-[#0b4f86]"
          />
        </div>

        {/* Text */}
        <div className="max-w-2xl px-2">
          <p
            className="text-base md:text-xl lg:text-2xl text-[#2c4b47] font-normal leading-relaxed"
            style={{ lineHeight: '1.85' }}
          >
            شكراً {requestData.beneficiaryName} لثقتكم بنا .
            يعمل فريقنا حالياً على مراجعة طلبكم لضمان وصول المساعدات
            لمستحقيها بأعلى معايير الشفافية
          </p>
        </div>

        {/* Request Card */}
        <div className="w-full md:w-[560px] bg-[#0b4f86] text-white p-6 md:p-10 rounded-3xl shadow-2xl relative overflow-hidden">

          <div className="absolute inset-0 opacity-10 flex justify-around items-center pointer-events-none">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="1"
              className="w-20 h-20 md:w-32 md:h-32"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="1"
              className="w-20 h-20 md:w-32 md:h-32"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>

          <div className="relative z-10 space-y-3 md:space-y-4">

            <h2 className="text-xl md:text-2xl lg:text-3xl font-semibold">
              حالة الطلب : {requestData.requestStatus}
            </h2>

            <div className="h-px bg-white/20 w-1/2 mx-auto"></div>

            <p className="text-base md:text-lg lg:text-xl font-light opacity-90">
              رقم الطلب المرجعي :
              <span className="font-mono font-medium tracking-widest mr-2">
                {requestData.requestNumber}
              </span>
            </p>

            <p className="text-sm opacity-80">
              تاريخ الإنشاء : {requestData.createdAt}
            </p>

          </div>
        </div>

        {/* Button */}
        <button
          onClick={() => navigate('/')}
          className="bg-[#2386df] hover:bg-[#1769aa] text-white px-10 md:px-16 py-3 md:py-4 rounded-2xl font-bold text-base md:text-lg transition-all shadow-lg cursor-pointer"
        >
          العودة للرئيسية
        </button>

      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-white mt-8 md:mt-12 pt-10 md:pt-16 shadow-sm">

        <div className="max-w-7xl mx-auto px-4 md:px-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-16 pb-8 md:pb-12">

          
          <div className="space-y-4 md:space-y-5">
            <h3 className="font-bold text-lg md:text-xl text-[#0b4f86]">
              منصة جسر الدعم
            </h3>

            <p
              className="text-[#52677d] text-xs md:text-sm leading-relaxed"
              style={{ lineHeight: '1.85' }}
            >
              المنصة الرقمية الرائدة في المنطقة العربية لتوحيد جهود
              العمل الخيري وضمان وصول الأمانة إلى مستحقيها بأفضل السبل الممكنة.
            </p>

            <div className="flex gap-4 md:gap-5 pt-1">
              <button className="text-blue-700 hover:text-blue-500">
                <Share2 size={20} />
              </button>

              <button className="text-blue-700 hover:text-blue-500">
                <Mail size={20} />
              </button>

              <button className="text-blue-700 hover:text-blue-500">
                <Phone size={20} />
              </button>
            </div>
          </div>

          
          <div className="space-y-4 md:space-y-5">
            <h3 className="font-bold text-lg md:text-xl text-[#0b4f86]">
              روابط سريعة
            </h3>

            <ul className="space-y-3 md:space-y-4 text-[#52677d] text-xs md:text-sm">
              <li className="hover:text-blue-500 transition-colors cursor-pointer">
                مزايا المنصة
              </li>

              <li
                onClick={() => {
                  navigate('/');
                  setTimeout(() => {
                    document
                      .getElementById('faq')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
                className="hover:text-[#0875d1] cursor-pointer"
              >
                الأسئلة الشائعة
              </li>

              <li
                onClick={() => navigate('/login')}
                className="hover:text-[#0875d1] cursor-pointer"
              >
                تسجيل الدخول
              </li>
            </ul>
          </div>

          
          <div className="space-y-4 md:space-y-5">
            <h3 className="font-bold text-lg md:text-xl text-[#0b4f86]">
              تواصل معنا
            </h3>

            <ul className="space-y-3 md:space-y-4 text-[#52677d]">

              <li className="flex items-center gap-2 md:gap-3">
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <MapPin size={14} />
                </div>

                <span className="text-xs md:text-sm">
                  فلسطين - قطاع غزة
                </span>
              </li>

              <li className="flex items-center gap-2 md:gap-3">
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <Mail size={14} />
                </div>

                <span className="text-xs md:text-sm">
                  info@alkhair.org
                </span>
              </li>

              <li className="flex items-center gap-2 md:gap-3">
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <Phone size={14} />
                </div>

                <span className="text-xs md:text-sm" dir="ltr">
                  +966 800 123 456
                </span>
              </li>

            </ul>
          </div>

        </div>

      </footer>
    </div>
  );
};

export default RequestSuccess;
