import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';

import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminTopNav from '../../components/admin/AdminTopNav';
import AdminActionModal from '../../components/admin/AdminActionModal';
import api from '../../lib/api';
import { isRejectedRequest } from '../../lib/adminRequestStatus';

const AdminRejectedRequests = () => {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState({ type: null, row: null, action: null });

  const rejectedCount = useMemo(() => rows.length, [rows]);

  const closeModal = () => {
    setModal({ type: null, row: null, action: null });
    setSaving(false);
  };

  const fetchRejectedRequests = async () => {
    try {
      setError('');
      const [beneficiariesResponse, institutionsResponse] = await Promise.all([
        api.get('/admin/beneficiaries'),
        api.get('/admin/institutions'),
      ]);

      const beneficiaries = (beneficiariesResponse.data.data || [])
        .filter(isRejectedRequest)
        .map((item) => ({
          ...item,
          id: `BEN${item.id}`,
          entity_id: item.id,
          entity_type: 'beneficiary',
          type: 'مستفيد',
          date: item.date || '',
        }));

      const institutions = (institutionsResponse.data.data || [])
        .filter(isRejectedRequest)
        .map((item) => ({
          ...item,
          id: `ORG${item.id}`,
          entity_id: item.id,
          entity_type: 'institution',
          type: 'مؤسسة',
        }));

      setRows([...beneficiaries, ...institutions]);
    } catch (error) {
      setError(error.response?.data?.message || 'تعذر تحميل الطلبات المرفوضة');
    }
  };

  useEffect(() => {
    fetchRejectedRequests();
  }, []);

  const approveRequest = async () => {
    setSaving(true);
    try {
      if (modal.row.entity_type === 'institution') {
        await api.post(`/institutions/${modal.row.entity_id}/approve`);
      } else {
        await api.patch(`/beneficiaries/${modal.row.entity_id}/status`, {
          status: 'platform_verified',
        });
      }

      await fetchRejectedRequests();
      closeModal();
    } catch (error) {
      setError(error.response?.data?.message || 'تعذر اعتماد الطلب');
      setSaving(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#f5f8fc] font-sans" dir="rtl">
      <AdminSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminTopNav />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="bg-[#0b4f86] p-4 text-white font-bold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <RotateCcw size={18} />
                الطلبات المرفوضة
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs">
                {rejectedCount} طلب
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="ui-table w-full text-right text-sm">
                <thead>
                  <tr className="bg-[#0b4f86] text-white">
                    <th className="p-4">رقم الطلب</th>
                    <th className="p-4">اسم الجهة</th>
                    <th className="p-4">نوع الجهة</th>
                    <th className="p-4">المنطقة</th>
                    <th className="p-4">الحالة</th>
                    <th className="p-4 text-center">الإجراء</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b hover:bg-gray-50 transition">
                      <td className="p-4 font-mono">{row.id}</td>
                      <td className="p-4 font-bold">{row.name}</td>
                      <td className="p-4">{row.type}</td>
                      <td className="p-4">{row.region || 'غير محدد'}</td>
                      <td className={`p-4 font-bold ${row.statusColor}`}>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${row.dot}`}></span>
                          {row.status}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center gap-2">
                          <CheckCircle2
                            size={16}
                            className="text-emerald-600 cursor-pointer"
                            onClick={() => setModal({ type: 'approve', row, action: null })}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}

                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-sm text-gray-500">
                        لا توجد طلبات مرفوضة حاليا
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>

        <footer className="bg-[#0b4f86] text-white py-2 text-center text-sm">
          بياناتك مشفرة ومحمية بالكامل
        </footer>

        <AdminActionModal
          open={modal.type === 'approve'}
          title="إعادة اعتماد الطلب"
          description={`سيتم اعتماد طلب ${modal.row?.name || 'هذه الجهة'} وإعادته للحالة المقبولة.`}
          confirmLabel="اعتماد"
          loading={saving}
          onConfirm={approveRequest}
          onClose={closeModal}
        />

      </div>
    </div>
  );
};

export default AdminRejectedRequests;
