import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

const AssociationSettingsPage = () => {
  const navigate = useNavigate();
  const [institution, setInstitution] = useState({});

  useEffect(() => {
    api.get('/auth/me')
      .then((response) => setInstitution(response.data.user.institution || {}))
      .catch(() => setInstitution({}));
  }, []);

  return (
    <div dir="rtl" className="min-h-screen bg-[#f1f6fb] flex flex-col">
      <header className="bg-[#0b4f86] text-white px-6 py-4 flex items-center justify-between" dir="ltr">
        <button onClick={() => navigate('/associations/dashboard')} className="p-2 rounded-full hover:bg-white/10">
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-xl font-bold">إعدادات المؤسسة</h1>
      </header>

      <main className="max-w-3xl w-full mx-auto p-6 flex-1">
        <section className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-2xl font-bold text-[#0b4f86]">{institution.name || 'المؤسسة'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-[#f1f6fb] p-4">
              <span className="block text-gray-500 mb-1">البريد الإلكتروني</span>
              <strong>{institution.email || '-'}</strong>
            </div>
            <div className="rounded-xl bg-[#f1f6fb] p-4">
              <span className="block text-gray-500 mb-1">رقم التواصل</span>
              <strong>{institution.phone || '-'}</strong>
            </div>
            <div className="rounded-xl bg-[#f1f6fb] p-4">
              <span className="block text-gray-500 mb-1">المدينة</span>
              <strong>{institution.city || '-'}</strong>
            </div>
            <div className="rounded-xl bg-[#f1f6fb] p-4">
              <span className="block text-gray-500 mb-1">الحالة</span>
              <strong>{institution.status || '-'}</strong>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AssociationSettingsPage;
