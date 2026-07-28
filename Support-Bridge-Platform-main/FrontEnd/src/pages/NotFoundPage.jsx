import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#e8f0f8] flex items-center justify-center px-4" dir="rtl">
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-md w-full">
        <h1 className="text-3xl font-bold text-[#0b4f86] mb-3">الصفحة غير موجودة</h1>
        <p className="text-gray-600 mb-6">الرابط الذي تحاول الوصول إليه غير متاح.</p>
        <button onClick={() => navigate('/')} className="bg-[#2386df] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#1769aa] transition">
          العودة للرئيسية
        </button>
      </div>
    </div>
  );
};

export default NotFoundPage;
