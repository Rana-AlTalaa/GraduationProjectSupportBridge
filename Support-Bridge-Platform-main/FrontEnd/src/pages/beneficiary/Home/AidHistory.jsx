import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ChevronDown,
  Utensils,
  PlusSquare,
  Star,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  FileText,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import api from '../../../lib/api';

const ITEMS_PER_PAGE = 5;

const deliveryStatusMeta = (campaign) => {
  if (campaign.delivery_status === 'received') {
    return {
      label: 'مستلم',
      className: 'bg-emerald-100 text-emerald-700',
    };
  }

  return {
    label: 'لم يستلم',
    className: 'bg-amber-100 text-amber-700',
  };
};

const iconForCampaign = (campaign) => (
  campaign.icon === 'utensils'
    ? <Utensils size={34} />
    : <PlusSquare size={34} />
);

const typeOptions = [
  { value: 'all', label: 'الكل' },
  { value: 'food', label: 'غذاء' },
  { value: 'health', label: 'صحة' },
  { value: 'education', label: 'تعليم' },
  { value: 'housing', label: 'إيواء' },
];

const categoryForRawType = (type = '') => {
  if (type.includes('medical') || type.includes('health')) return 'health';
  if (type.includes('school') || type.includes('education')) return 'education';
  if (type.includes('shelter') || type.includes('housing')) return 'housing';
  return 'food';
};

const CampaignCard = ({ card }) => {
  const navigate = useNavigate();
  const statusMeta = deliveryStatusMeta(card);

  return (
    <div className="rounded-3xl overflow-hidden shadow-sm border border-[#d8e2e0]">
      <div className="bg-[#0b5c4b] p-4 flex justify-between items-center text-white">
        <button
          type="button"
          onClick={() => navigate(`/beneficiary/aid-history/${card.id}`)}
          className="rounded-full bg-white/10 p-2 transition hover:bg-white/20"
        >
          <FileText size={18} />
        </button>

        <div className="flex-1 text-right px-3">
          <h4 className="text-lg font-bold">{card.title}</h4>
          <p className="text-xs opacity-80">نوع المساعدة: {card.type}</p>
        </div>

        <button
          type="button"
          disabled={!card.feedback_allowed}
          onClick={() => navigate(`/beneficiary/aid-history/${card.id}/feedback`)}
          className={`shrink-0 rounded-full p-2 transition ${
            card.feedback_allowed
              ? 'cursor-pointer text-yellow-300 hover:bg-white/10'
              : 'cursor-not-allowed text-white/30'
          }`}
          title={card.feedback_allowed ? 'قيّم المساعدة' : 'التقييم متاح بعد الاستلام'}
        >
          <Star
            size={22}
            className={card.feedback_submitted ? 'fill-yellow-300' : ''}
          />
        </button>
      </div>

      <div className="bg-[#d4dedd] p-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1 text-gray-800 font-medium text-sm text-right">
          <p>الكمية: {card.quantity}</p>
          <p>التاريخ: {card.date || '-'}</p>
          <p>الجهة الموزعة: {card.organization || '-'}</p>
          <p>المندوب: {card.delegate?.name || '-'}</p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span className={`rounded-xl px-4 py-2 text-xs font-bold ${statusMeta.className}`}>
            {statusMeta.label}
          </span>

          {card.feedback_submitted && (
            <span className="rounded-xl bg-[#0b5c4b] px-3 py-2 text-xs font-bold text-white">
              تم إرسال التقييم
            </span>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/beneficiary/aid-history/${card.id}`)}
              className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#0b5c4b] shadow-sm transition hover:bg-gray-100"
            >
              عرض التفاصيل
            </button>

            {card.feedback_allowed && (
              <button
                type="button"
                onClick={() => navigate(`/beneficiary/aid-history/${card.id}/feedback`)}
                className="rounded-xl bg-[#4a9e86] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#3e8c75]"
              >
                {card.feedback_submitted ? 'تعديل التقييم' : 'قيّم المساعدة'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Pagination = ({ current, total, onChange }) => (
  <div className="flex justify-center items-center gap-2 py-4">
    <button
      type="button"
      onClick={() => onChange(Math.max(1, current - 1))}
      className="w-9 h-9 rounded-xl bg-[#e8efee] text-[#0b5c4b] font-bold flex items-center justify-center"
    >
      <ChevronRight size={18} />
    </button>

    {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
      <button
        key={n}
        type="button"
        onClick={() => onChange(n)}
        className={`w-9 h-9 rounded-xl font-bold text-sm ${
          n === current
            ? 'bg-[#0b5c4b] text-white'
            : 'bg-white text-gray-600 shadow-sm'
        }`}
      >
        {n}
      </button>
    ))}

    <button
      type="button"
      onClick={() => onChange(Math.min(total, current + 1))}
      className="w-9 h-9 rounded-xl bg-[#e8efee] text-[#0b5c4b] font-bold flex items-center justify-center"
    >
      <ChevronLeft size={18} />
    </button>
  </div>
);

const AidHistory = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({});
  const [campaigns, setCampaigns] = useState([]);
  const [status, setStatus] = useState('all');
  const [aidType, setAidType] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/aid-history')
      .then((response) => {
        setStats(response.data.stats || {});
        setCampaigns(response.data.campaigns || []);
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  const filteredCampaigns = useMemo(() => {
    let result = [...campaigns];

    if (status !== 'all') {
      result = result.filter((campaign) => campaign.delivery_status === status);
    }

    if (aidType !== 'all') {
      result = result.filter((campaign) => categoryForRawType(campaign.raw_type) === aidType);
    }

    if (search.trim()) {
      const value = search.trim().toLowerCase();
      result = result.filter((campaign) =>
        [campaign.title, campaign.type, campaign.organization, campaign.delegate?.name]
          .filter(Boolean)
          .some((item) => item.toLowerCase().includes(value))
      );
    }

    return result;
  }, [aidType, campaigns, search, status]);

  useEffect(() => {
    setPage(1);
  }, [status, aidType, search]);

  const totalPages = Math.max(1, Math.ceil(filteredCampaigns.length / ITEMS_PER_PAGE));
  const paginatedCampaigns = filteredCampaigns.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-bold text-[#0b5c4b]" dir="rtl">
        جاري تحميل سجل المساعدات...
      </div>
    );
  }

  return (
    <div
      className="bg-[#f0f4f3] font-sans text-right min-h-screen flex flex-col"
      dir="rtl"
    >
      <main className="max-w-4xl mx-auto p-4 space-y-6 flex-1 w-full">
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => navigate('/beneficiary/home')}
            className="rounded-full bg-white p-2 text-[#0b5c4b] shadow-sm transition hover:bg-[#e8efee]"
          >
            <ArrowLeft size={20} />
          </button>

          <h1 className="text-2xl font-bold text-[#0b5c4b]">سجل المساعدات</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-[#0b5c4b] text-white rounded-xl p-3 text-center">
            <h3 className="text-xs font-bold mb-1">إجمالي المساعدات</h3>
            <div className="text-2xl font-black">{stats.total_aids ?? 0}</div>
            <div className="text-xs opacity-75">مساعدة</div>
          </div>

          <div className="bg-[#0b5c4b] text-white rounded-xl p-3">
            <h3 className="text-xs font-bold mb-2 text-center">الفئات</h3>
            <div className="grid grid-cols-2 gap-x-2 text-xs">
              <span>غذاء: {stats.categories_stats?.food ?? 0}%</span>
              <span>صحة: {stats.categories_stats?.health ?? 0}%</span>
              <span>تعليم: {stats.categories_stats?.education ?? 0}%</span>
              <span>إيواء: {stats.categories_stats?.housing ?? 0}%</span>
            </div>
          </div>

          <div className="bg-[#0b5c4b] text-white rounded-xl p-3 border-2 border-white/25">
            <h3 className="text-xs font-bold mb-1 text-center">آخر استلام</h3>
            <div className="text-xs opacity-85 space-y-0.5 text-center">
              <p>{stats.last_delivery?.date || '-'}</p>
              <p>{stats.last_delivery?.time || '-'}</p>
              <p>{stats.last_delivery?.location || '-'}</p>
            </div>
          </div>
        </div>

        <div className="bg-[#066b5b] rounded-[28px] p-6 shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="flex flex-col gap-2">
              <label className="text-white text-sm font-medium pr-1">فلترة حسب حالة الاستلام</label>
              <div className="relative">
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="w-full bg-[#0d8a76] text-white rounded-2xl py-3 px-4 appearance-none outline-none cursor-pointer"
                >
                  <option value="all">الكل</option>
                  <option value="received">مستلم</option>
                  <option value="not_received">لم يستلم</option>
                </select>

                <ChevronDown
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white pointer-events-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-white text-sm font-medium pr-1">فلترة حسب نوع المساعدة</label>
              <div className="relative">
                <select
                  value={aidType}
                  onChange={(event) => setAidType(event.target.value)}
                  className="w-full bg-[#0d8a76] text-white rounded-2xl py-3 px-4 appearance-none outline-none cursor-pointer"
                >
                  {typeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white pointer-events-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-white text-sm font-medium pr-1">البحث حسب المساعدة أو الجهة</label>
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="ابحث..."
                  className="w-full bg-[#0d8a76] text-white placeholder-white/60 rounded-2xl py-3 pr-4 pl-10 outline-none"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#e8e8e8] px-5 py-3 text-center text-sm font-bold text-[#066b5b]">
              النتائج: {filteredCampaigns.length}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {paginatedCampaigns.length > 0 ? (
            paginatedCampaigns.map((card) => (
              <CampaignCard
                key={card.id}
                card={card}
              />
            ))
          ) : (
            <div className="rounded-3xl bg-white px-6 py-10 text-center text-gray-500 shadow-sm">
              لا توجد نتائج مطابقة.
            </div>
          )}
        </div>

        <Pagination
          current={page}
          total={totalPages}
          onChange={setPage}
        />
      </main>

      <footer
        dir="rtl"
        className="py-4 text-center text-sm text-gray-500"
      />
    </div>
  );
};

export default AidHistory;
