import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Package,
  MapPin,
  Building2,
  User,
  Phone,
  Mail,
  ClipboardList,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

import api from '../../../lib/api';

const deliveryStatusMeta = (item) => (
  item?.delivery_status === 'received'
    ? { label: 'مستلم', className: 'bg-emerald-100 text-emerald-700' }
    : { label: 'لم يستلم', className: 'bg-amber-100 text-amber-700' }
);

const InfoCard = ({ icon, label, value }) => (
  <div className="rounded-2xl bg-[#d6e2df] px-4 py-4 text-right shadow-sm">
    <div className="mb-2 flex items-center gap-2 text-[#0b5c4b]">
      {icon}
      <span className="text-sm font-bold">{label}</span>
    </div>
    <p className="text-base font-semibold text-[#163b37]">{value || '-'}</p>
  </div>
);

const AidHistoryDetails = () => {
  const navigate = useNavigate();
  const { itemId } = useParams();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/aid-history/${itemId}`)
      .then((response) => {
        setItem(response.data);
        setError('');
      })
      .catch((requestError) => {
        console.error(requestError);
        setError(requestError.response?.data?.message || 'تعذر تحميل تفاصيل المساعدة.');
      })
      .finally(() => setLoading(false));
  }, [itemId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-bold text-[#0b5c4b]" dir="rtl">
        جاري تحميل التفاصيل...
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center text-[#0b5c4b]" dir="rtl">
        {error || 'لم يتم العثور على المساعدة المطلوبة.'}
      </div>
    );
  }

  const statusMeta = deliveryStatusMeta(item);

  return (
    <div className="min-h-screen bg-[#eef3f2] font-sans" dir="rtl">
      <main className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/beneficiary/aid-history')}
            className="rounded-full bg-white p-2 text-[#0b5c4b] shadow-sm transition hover:bg-[#e6efed]"
          >
            <ArrowLeft size={20} />
          </button>

          <h1 className="text-2xl font-bold text-[#0b5c4b]">تفاصيل المساعدة</h1>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        <section className="rounded-[28px] bg-[#0b5c4b] px-6 py-7 text-white shadow-lg">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="text-right">
              <p className="text-sm text-white/70">مرجع المساعدة</p>
              <h2 className="mt-1 text-3xl font-bold">{item.reference_number || item.project_code || '-'}</h2>
              <p className="mt-3 text-lg font-semibold">{item.title}</p>
              <p className="mt-1 text-sm text-white/75">{item.organization || '-'}</p>
            </div>

            <div className="flex flex-col items-end gap-3">
              <span className={`rounded-full px-4 py-2 text-sm font-bold ${statusMeta.className}`}>
                {statusMeta.label}
              </span>

              {item.feedback_submitted && (
                <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white">
                  تم إرسال تقييمك
                </span>
              )}

              <button
                type="button"
                disabled={!item.feedback_allowed}
                onClick={() => navigate(`/beneficiary/aid-history/${item.id}/feedback`)}
                className={`rounded-2xl px-5 py-2.5 text-sm font-bold transition ${
                  item.feedback_allowed
                    ? 'bg-[#2fb29e] text-white hover:bg-[#259989]'
                    : 'cursor-not-allowed bg-white/10 text-white/50'
                }`}
              >
                {item.feedback_submitted ? 'تعديل التقييم' : 'قيّم المساعدة'}
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <InfoCard icon={<Package size={18} />} label="نوع المساعدة" value={item.type} />
          <InfoCard icon={<ClipboardList size={18} />} label="الكمية" value={item.quantity} />
          <InfoCard icon={<CalendarDays size={18} />} label="التاريخ" value={item.date} />
          <InfoCard icon={<MapPin size={18} />} label="المنطقة" value={item.target_region} />
          <InfoCard icon={<Building2 size={18} />} label="المؤسسة" value={item.organization} />
          <InfoCard icon={<ClipboardList size={18} />} label="رمز المشروع" value={item.project_code} />
          <InfoCard icon={<CheckCircle2 size={18} />} label="حالة التسليم" value={statusMeta.label} />
          <InfoCard icon={<CalendarDays size={18} />} label="وقت التسليم" value={item.delivered_at ? new Date(item.delivered_at).toLocaleString('ar') : '-'} />
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_0.9fr]">
          <div className="rounded-[28px] bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-xl font-bold text-[#0b5c4b]">وصف المساعدة</h3>
            <p className="leading-8 text-[#36504c]">
              {item.description || 'لا يوجد وصف إضافي لهذه المساعدة.'}
            </p>
          </div>

          <div className="rounded-[28px] bg-[#d6e2df] p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2 text-[#0b5c4b]">
              <User size={18} />
              <h3 className="text-xl font-bold">المندوب المسؤول</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 overflow-hidden rounded-2xl bg-[#0b5c4b] text-white flex items-center justify-center text-2xl font-bold">
                  {item.delegate?.avatar_url ? (
                    <img
                      src={item.delegate.avatar_url}
                      alt={item.delegate.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    item.delegate?.name?.charAt(0) || 'م'
                  )}
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold text-[#163b37]">{item.delegate?.name || '-'}</p>
                  <p className="text-sm text-[#5d7772]">{item.delegate?.institution_name || '-'}</p>
                </div>
              </div>

              <InfoCard icon={<MapPin size={16} />} label="المنطقة" value={item.delegate?.region} />
              <InfoCard icon={<Phone size={16} />} label="الجوال" value={item.delegate?.phone} />
              <InfoCard icon={<Mail size={16} />} label="البريد" value={item.delegate?.email} />
            </div>
          </div>
        </section>

        <section className="rounded-[28px] bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-[#0b5c4b]">
            <Star size={18} />
            <h3 className="text-xl font-bold">التقييم الحالي</h3>
          </div>

          {item.feedback ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#f5faf9] px-4 py-4 text-[#163b37]">
                <p className="font-bold">النجوم: {item.feedback.rating} / 5</p>
                <p className="mt-2 text-sm text-[#5d7772]">
                  {item.feedback.comment || 'لا توجد ملاحظات مكتوبة.'}
                </p>
              </div>

              {item.feedback.features?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {item.feedback.features.map((feature) => (
                    <span
                      key={feature}
                      className="rounded-full bg-[#d6e2df] px-3 py-1 text-sm font-bold text-[#0b5c4b]"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#f5faf9] px-4 py-6 text-center text-sm font-semibold text-[#5d7772]">
              لم يتم إرسال تقييم لهذه المساعدة بعد.
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default AidHistoryDetails;
