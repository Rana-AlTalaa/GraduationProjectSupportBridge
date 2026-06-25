import { useEffect, useState } from 'react';
import {
  Star,
  CheckCircle2,
  ShieldCheck,
  User,
  Share2,
  Mail,
  Phone,
  MapPin,
  ArrowLeft,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

import AdminActionModal from '../../../components/admin/AdminActionModal';
import api from '../../../lib/api';

const features = [
  { id: 'time', label: 'الالتزام بالوقت' },
  { id: 'treatment', label: 'حسن المعاملة' },
  { id: 'professional', label: 'الاحترافية' },
  { id: 'communication', label: 'التواصل الفعال' },
];

const featureLabels = Object.fromEntries(features.map((item) => [item.id, item.label]));
const ratingLabels = ['راض جدًا', 'راض', 'محايد', 'غير راض', 'غير راض جدًا'];

const FeedbackPage = () => {
  const navigate = useNavigate();
  const { itemId } = useParams();

  const [aidItem, setAidItem] = useState(null);
  const [rating, setRating] = useState(3);
  const [comment, setComment] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [messageModal, setMessageModal] = useState({
    open: false,
    title: '',
    description: '',
    onConfirm: null,
  });

  useEffect(() => {
    if (!itemId) {
      setPageLoading(false);
      return;
    }

    api.get(`/aid-history/${itemId}`)
      .then((response) => {
        const item = response.data;
        setAidItem(item);

        if (item.feedback) {
          setRating(item.feedback.rating || 3);
          setComment(item.feedback.comment || '');
          setSelectedFeatures(Array.isArray(item.feedback.features) ? item.feedback.features : []);
        }
      })
      .catch((error) => {
        console.error(error);
        setMessageModal({
          open: true,
          title: 'تعذر التحميل',
          description: error.response?.data?.message || 'تعذر تحميل بيانات التقييم.',
          onConfirm: () => navigate('/beneficiary/aid-history'),
        });
      })
      .finally(() => setPageLoading(false));
  }, [itemId, navigate]);

  const toggleFeature = (feature) => {
    setSelectedFeatures((current) => (
      current.includes(feature)
        ? current.filter((item) => item !== feature)
        : [...current, feature]
    ));
  };

  const handleSubmitFeedback = async () => {
    if (!itemId) return;

    try {
      setLoading(true);

      await api.post(`/aid-history/${itemId}/feedback`, {
        rating,
        features: selectedFeatures,
        comment,
      });

      setMessageModal({
        open: true,
        title: 'تم الإرسال',
        description: 'تم إرسال التقييم بنجاح.',
        onConfirm: () => navigate(`/beneficiary/aid-history/${itemId}`),
      });
    } catch (error) {
      console.error('خطأ أثناء إرسال التقييم', error);
      setMessageModal({
        open: true,
        title: 'تعذر الإرسال',
        description: error.response?.data?.message || 'حدث خطأ أثناء إرسال التقييم.',
        onConfirm: null,
      });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-bold text-[#126458]" dir="rtl">
        جاري تحميل بيانات التقييم...
      </div>
    );
  }

  if (!aidItem) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center text-[#126458]" dir="rtl">
        لا توجد مساعدة صالحة للتقييم.
      </div>
    );
  }

  return (
    <div className="bg-gray-50 font-sans text-right min-h-screen" dir="rtl">
      <div className="mx-auto max-w-4xl px-4 pt-6">
        <button
          type="button"
          onClick={() => navigate(`/beneficiary/aid-history/${itemId}`)}
          className="rounded-full bg-white p-2 text-[#126458] shadow-sm transition hover:bg-[#edf3f2]"
        >
          <ArrowLeft size={20} />
        </button>
      </div>

      <div className="text-center mt-6 md:mt-10 mb-5 md:mb-8 px-4">
        <h1 className="text-2xl md:text-3xl font-bold text-[#0a584e] mb-2 md:mb-4">
          قيّم تجربتك مع مندوبنا
        </h1>

        <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
          رأيك يساعدنا في تحسين جودة خدماتنا وضمان وصول المساعدات بأفضل صورة ممكنة.
        </p>
      </div>

      <main className="max-w-4xl mx-auto px-3 md:px-4 pb-12 md:pb-20">
        <div className="bg-[#126458] rounded-2xl p-4 md:p-8 mb-5 md:mb-8 flex items-center gap-4 md:gap-6 shadow-lg">
          <div className="bg-gray-300 w-12 h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
            {aidItem.delegate?.avatar_url ? (
              <img
                src={aidItem.delegate.avatar_url}
                alt={aidItem.delegate.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={28} className="md:w-10 md:h-10 text-white" />
            )}
          </div>

          <div className="text-white space-y-2 md:space-y-3 flex-1 text-right">
            <div className="text-base md:text-xl font-medium">
              <span className="opacity-80">اسم المندوب: </span>
              <span className="font-bold">{aidItem.delegate?.name || '...'}</span>
            </div>

            <div className="text-base md:text-xl font-medium">
              <span className="opacity-80">رقم المرجع: </span>
              <span className="font-bold">{aidItem.reference_number || '...'}</span>
            </div>

            <div className="text-sm md:text-base text-white/80">
              {aidItem.title} - {aidItem.organization}
            </div>
          </div>
        </div>

        <div className="bg-white border-2 border-gray-100 rounded-3xl p-4 md:p-8 relative shadow-sm">
          <div className="absolute top-4 left-4 md:top-6 md:left-6 text-[#126458] bg-[#d7e5e3] p-1.5 md:p-2 rounded-lg">
            <ShieldCheck size={24} className="md:w-8 md:h-8" />
          </div>

          <h2 className="text-center text-[#126458] text-xl md:text-2xl font-bold mb-6 md:mb-10">
            كيف كانت تجربتك؟
          </h2>

          <div className="flex justify-between max-w-2xl mx-auto mb-6 md:mb-10">
            {ratingLabels.map((label, index) => {
              const starValue = 5 - index;

              return (
                <div
                  key={label}
                  className="flex flex-col items-center gap-1 md:gap-2 cursor-pointer"
                  onClick={() => setRating(starValue)}
                >
                  <Star
                    size={28}
                    className={`md:w-10 md:h-10 ${starValue <= rating ? 'text-yellow-400' : 'text-gray-200'}`}
                    fill={starValue <= rating ? '#facc15' : 'none'}
                  />

                  <span className="text-gray-700 font-medium text-[10px] md:text-sm text-center">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 md:gap-4 max-w-2xl mx-auto mb-6 md:mb-10">
            {features.map((feature) => (
              <button
                key={feature.id}
                type="button"
                onClick={() => toggleFeature(feature.id)}
                className={`flex items-center justify-between p-3 md:p-4 rounded-xl border transition-all ${
                  selectedFeatures.includes(feature.id)
                    ? 'bg-[#d7e5e3] border-[#126458] text-[#126458]'
                    : 'bg-white border-gray-200 text-gray-400'
                }`}
              >
                <span className="font-bold text-sm md:text-lg">{feature.label}</span>
                <CheckCircle2
                  size={20}
                  className={`md:w-6 md:h-6 ${selectedFeatures.includes(feature.id) ? 'fill-[#126458] text-white' : 'text-gray-200'}`}
                />
              </button>
            ))}
          </div>

          <div className="max-w-2xl mx-auto mb-6 md:mb-10">
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="ملاحظات إضافية"
              className="w-full border-2 border-gray-200 rounded-2xl p-3 md:p-4 h-32 md:h-40 focus:outline-none focus:border-[#126458] transition-colors resize-none text-sm md:text-base"
            />
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSubmitFeedback}
              disabled={loading || !aidItem.feedback_allowed}
              className="bg-[#2fb29e] hover:bg-[#289c8a] text-white font-bold py-2.5 md:py-3 px-10 md:px-16 rounded-xl text-sm md:text-base transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'جاري الإرسال...' : 'إرسال التقييم'}
            </button>
          </div>
        </div>

        {selectedFeatures.length > 0 && (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-lg font-bold text-[#126458]">العناصر المحددة</h3>
            <div className="flex flex-wrap gap-2">
              {selectedFeatures.map((feature) => (
                <span
                  key={feature}
                  className="rounded-full bg-[#d7e5e3] px-3 py-1 text-sm font-bold text-[#126458]"
                >
                  {featureLabels[feature] || feature}
                </span>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white pt-8 md:pt-12 pb-6 px-4 md:px-6 lg:px-24 mt-8 md:mt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 border-b border-gray-100 pb-8 md:pb-10">
          <div className="space-y-3 md:space-y-4">
            <h3 className="text-[#22a699] font-bold text-base md:text-lg">منصة جسر الدعم</h3>
            <p className="text-gray-500 text-xs md:text-sm leading-relaxed">
              المنصة الرقمية الرائدة في المنطقة العربية لتوحيد جهود العمل الخيري وضمان وصول الأمانة إلى مستحقيها بأفضل السبل الممكنة.
            </p>

            <div className="flex gap-4 text-[#22a699]">
              <button type="button"><Share2 size={18} /></button>
              <button type="button"><Mail size={18} /></button>
              <button type="button"><Phone size={18} /></button>
            </div>
          </div>

          <div className="space-y-3 md:space-y-4">
            <h3 className="text-[#22a699] font-bold text-base md:text-lg">روابط سريعة</h3>
            <ul className="text-gray-600 space-y-2 text-xs md:text-sm">
              <li className="hover:text-[#22a699] cursor-pointer">مزايا المنصة</li>
              <li className="hover:text-[#22a699] cursor-pointer">الأسئلة الشائعة</li>
              <li className="hover:text-[#22a699] cursor-pointer">تسجيل الدخول</li>
            </ul>
          </div>

          <div className="space-y-3 md:space-y-4">
            <h3 className="text-[#22a699] font-bold text-base md:text-lg">تواصل معنا</h3>
            <ul className="text-gray-600 space-y-2 md:space-y-3 text-xs md:text-sm">
              <li className="flex items-center gap-2">
                <MapPin size={14} className="text-gray-400 flex-shrink-0" />
                <span>فلسطين - قطاع غزة</span>
              </li>

              <li className="flex items-center gap-2">
                <Mail size={14} className="text-gray-400 flex-shrink-0" />
                <span>info@alkhair.org</span>
              </li>

              <li className="flex items-center gap-2">
                <Phone size={14} className="text-gray-400 flex-shrink-0" />
                <span>+966 800 123 456</span>
              </li>
            </ul>
          </div>
        </div>
      </footer>

      <AdminActionModal
        open={messageModal.open}
        title={messageModal.title}
        description={messageModal.description}
        confirmLabel="حسنًا"
        onConfirm={() => {
          const afterConfirm = messageModal.onConfirm;
          setMessageModal({ open: false, title: '', description: '', onConfirm: null });
          afterConfirm?.();
        }}
        onClose={() => setMessageModal({ open: false, title: '', description: '', onConfirm: null })}
      />
    </div>
  );
};

export default FeedbackPage;
