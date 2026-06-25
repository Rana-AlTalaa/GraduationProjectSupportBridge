import React from 'react';
import { Check } from 'lucide-react';

const RequestStatusPage = () => {
  return (
    <div className="min-h-screen bg-[#d8e3e1] flex flex-col font-sans" dir="rtl">

      <main className="flex-grow flex flex-col items-center justify-center px-4 py-8 md:py-10 text-center">

        
        <div className="w-24 h-24 md:w-32 md:h-32 bg-white/60 rounded-full flex items-center justify-center shadow-lg mb-6 md:mb-8">
          <Check size={44} className="md:w-16 md:h-16 text-[#005c4b] stroke-[3px]" />
        </div>

        
        <h2 className="text-sm md:text-base font-medium text-gray-800 max-w-[280px] md:max-w-[340px] leading-loose mb-6 md:mb-8">
          شكراً لثقتكم بنا . يعمل فريقنا حالياً على مراجعة طلبكم لضمان وصول المساعدات لمستحقيها بأعلى معايير الشفافية
        </h2>

        
        <div className="bg-[#005c4b] text-white w-full max-w-[320px] md:max-w-[420px] rounded-xl p-5 md:p-7 shadow-xl mb-5 md:mb-7">
          <h3 className="text-lg md:text-[22px] font-bold mb-2">حالة الطلب : قيد المراجعة</h3>
          <p className="text-xs md:text-[15px] opacity-90">رقم الطلب المرجعي : SB-8829-123</p>
        </div>

        
        <div className="flex gap-3 w-full max-w-[280px] md:max-w-[340px]">
          <button className="flex-1 bg-[#2db2a3] hover:bg-[#259185] text-white py-2.5 md:py-3 rounded-lg text-xs md:text-sm font-bold transition-all">
            الصفحة الرئيسية
          </button>
          <button className="flex-1 border-2 border-[#2db2a3] text-[#2db2a3] hover:bg-[#2db2a3] hover:text-white py-2.5 md:py-3 rounded-lg text-xs md:text-sm font-bold transition-all">
            الغاء الطلب
          </button>
        </div>

      </main>

      <footer></footer>

    </div>
  );
};

export default RequestStatusPage;