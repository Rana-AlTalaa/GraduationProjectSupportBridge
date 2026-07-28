import { ArrowLeft, ClipboardList, Loader2, Pencil, Star, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../lib/api';

const AssociationProjectDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/aid-projects/${id}`)
      .then((response) => {
        setProject(response.data);
        setError('');
      })
      .catch((requestError) => {
        setProject(null);
        setError(requestError.response?.data?.message || 'تعذر تحميل بيانات المشروع');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المشروع؟')) {
      return;
    }

    try {
      setDeleteLoading(true);
      setError('');
      await api.delete(`/aid-projects/${id}`);
      navigate('/associations/dashboard');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'تعذر حذف المشروع');
    } finally {
      setDeleteLoading(false);
    }
  };

  const assignments = project?.assignments?.length || project?.assignments_count || 0;
  const distributions = project?.distributions?.length || project?.distributions_count || 0;
  const progress = assignments > 0 ? Math.round((distributions / assignments) * 100) : 0;
  const distributionsByBeneficiary = new Map((project?.distributions || []).map((distribution) => [
    distribution.beneficiary_id,
    distribution,
  ]));
  const feedbackByBeneficiary = new Map((project?.feedback || []).map((feedback) => [
    feedback.beneficiary_id,
    feedback,
  ]));

  const beneficiaryRows = (project?.assignments || [])
    .map((assignment) => {
      const beneficiary = assignment.beneficiary;

      if (!beneficiary) {
        return null;
      }

      const distribution = distributionsByBeneficiary.get(beneficiary.id);
      const feedback = feedbackByBeneficiary.get(beneficiary.id);

      return {
        id: beneficiary.id,
        name: beneficiary.full_name,
        familySize: beneficiary.family_size,
        location: beneficiary.address || beneficiary.geographic_location || '-',
        received: Boolean(distribution),
        deliveredAt: distribution?.delivered_at || null,
        feedbackSubmitted: Boolean(feedback),
        rating: feedback?.rating ?? null,
      };
    })
    .filter(Boolean);

  return (
    <div dir="rtl" className="min-h-screen bg-[#f1f6fb] flex flex-col">
      <header className="bg-[#0b4f86] text-white px-6 py-4 flex items-center justify-between" dir="ltr">
        <button onClick={() => navigate('/associations/dashboard')} className="p-2 rounded-full hover:bg-white/10">
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-xl font-bold">تفاصيل المشروع</h1>
      </header>

      <main className="max-w-4xl w-full mx-auto p-6 flex-1">
        {loading && (
          <div className="flex justify-center py-16 text-[#0b4f86]">
            <Loader2 className="animate-spin" size={36} />
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {!loading && project && (
          <section className="bg-white rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3 text-[#0b4f86]">
                <ClipboardList size={28} />
                <h2 className="text-2xl font-bold">{project?.name || 'المشروع'}</h2>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/associations/project/${id}/edit`)}
                  className="bg-[#1769aa] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-[#0b5f59]"
                >
                  <Pencil size={16} />
                  تعديل
                </button>

                <button
                  onClick={handleDelete}
                  disabled={deleteLoading}
                  className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-red-700 disabled:opacity-60"
                >
                  {deleteLoading ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                  حذف
                </button>
              </div>
            </div>

            <p className="text-gray-600">{project?.description || 'لا يوجد وصف متاح'}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#f1f6fb] p-4">
                <span className="block text-sm text-gray-500">المنطقة</span>
                <strong>{project?.target_region || '-'}</strong>
              </div>
              <div className="rounded-xl bg-[#f1f6fb] p-4">
                <span className="block text-sm text-gray-500">عدد المستفيدين</span>
                <strong>{assignments}</strong>
              </div>
              <div className="rounded-xl bg-[#f1f6fb] p-4">
                <span className="block text-sm text-gray-500">نسبة الإنجاز</span>
                <strong>{progress}%</strong>
              </div>
            </div>

            <div className="rounded-2xl border border-[#d8e5e1] overflow-hidden">
              <div className="flex items-center justify-between bg-[#f1f6fb] px-4 py-3">
                <h3 className="text-lg font-bold text-[#0b4f86]">حالة المستفيدين</h3>
                <div className="flex gap-2 text-sm font-bold">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                    استلم {distributions}
                  </span>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-700">
                    لم يستلم {Math.max(assignments - distributions, 0)}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="ui-table w-full text-right">
                  <thead className="bg-white">
                    <tr className="border-b border-[#f1f6fb] text-sm text-gray-500">
                      <th className="px-4 py-3">المستفيد</th>
                      <th className="px-4 py-3">أفراد الأسرة</th>
                      <th className="px-4 py-3">الموقع</th>
                      <th className="px-4 py-3">حالة الاستلام</th>
                      <th className="px-4 py-3">التقييم</th>
                      <th className="px-4 py-3">وقت التسليم</th>
                    </tr>
                  </thead>
                  <tbody>
                    {beneficiaryRows.map((beneficiary) => (
                      <tr key={beneficiary.id} className="border-b border-[#f1f6fb] last:border-none">
                        <td className="px-4 py-3 font-medium text-[#0f172a]">{beneficiary.name}</td>
                        <td className="px-4 py-3">{beneficiary.familySize}</td>
                        <td className="px-4 py-3">{beneficiary.location}</td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-3 py-1 text-sm font-bold ${beneficiary.received ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                            {beneficiary.received ? 'استلم' : 'لم يستلم'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {beneficiary.feedbackSubmitted ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#fff3d6] px-3 py-1 text-sm font-bold text-[#b7791f]">
                              <Star size={14} className="fill-current" />
                              {beneficiary.rating}/5
                            </span>
                          ) : (
                            <span className="rounded-full bg-[#f5f8fc] px-3 py-1 text-sm font-bold text-gray-500">
                              مش مقيم
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {beneficiary.deliveredAt ? new Date(beneficiary.deliveredAt).toLocaleString('ar') : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default AssociationProjectDetailsPage;
