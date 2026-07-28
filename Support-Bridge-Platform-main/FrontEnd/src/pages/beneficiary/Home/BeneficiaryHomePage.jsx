import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  User,
  CheckCircle,
  XCircle,
  RotateCw,
  Bell,
  MessageSquare,
  MapPin,
  Newspaper,
  Users,
  PlusCircle,
  LogOut,
  CalendarDays,
  ShieldCheck,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

import logo from '../../../assets/lego.png';
import api from '../../../lib/api';
import useAuthStore from '../../../stores/useAuthStore';
import BeneficiaryQRCard from '../../../components/BeneficiaryQRCard';
import NotificationBellButton from '../../../components/NotificationBellButton';

const defaultBeneficiaryData = {
  full_name: '',
  account_status: {
    status: '',
    raw_status: '',
    qr_token: '',
    qr_active: false,
  },
  latest_request: {
    type: '',
    date: '',
  },
  upcoming_appointment: {
    is_scheduled: false,
    in_next_list: false,
    date: '',
    time: '',
    location: '',
    project_name: '',
    delegate_name: '',
    institution_name: '',
  },
  delegate: {
    id: null,
    name: '',
    phone: '',
    email: '',
    region: '',
    avatar_url: '',
    institution_name: '',
  },
  delivery_summary: {
    received_count: 0,
    pending_count: 0,
  },
  family_summary: {
    declared_family_size: 1,
    registered_family_members_count: 0,
    registered_household_size: 1,
    allowed_additional_members: 0,
    remaining_member_slots: 0,
    can_add_more_members: true,
  },
  aid_history: [],
  latest_news: [],
  notifications: [],
  family_members: [],
};

const normalizeBeneficiaryData = (data = {}) => ({
  ...defaultBeneficiaryData,
  ...data,
  account_status: {
    ...defaultBeneficiaryData.account_status,
    ...(data.account_status || {}),
  },
  latest_request: {
    ...defaultBeneficiaryData.latest_request,
    ...(data.latest_request || {}),
  },
  upcoming_appointment: {
    ...defaultBeneficiaryData.upcoming_appointment,
    ...(data.upcoming_appointment || {}),
  },
  delegate: {
    ...defaultBeneficiaryData.delegate,
    ...(data.delegate || {}),
  },
  delivery_summary: {
    ...defaultBeneficiaryData.delivery_summary,
    ...(data.delivery_summary || {}),
  },
  family_summary: {
    ...defaultBeneficiaryData.family_summary,
    ...(data.family_summary || {}),
  },
  aid_history: Array.isArray(data.aid_history) ? data.aid_history : [],
  latest_news: Array.isArray(data.latest_news)
    ? data.latest_news
    : Array.isArray(data.notifications)
      ? data.notifications
      : [],
  notifications: Array.isArray(data.notifications) ? data.notifications : [],
  family_members: Array.isArray(data.family_members) ? data.family_members : [],
});

const getStatusData = (status) => {
  switch (status) {
    case 'مكتمل':
      return {
        color: 'text-green-600',
        icon: <CheckCircle size={14} />,
      };
    case 'ملغي':
      return {
        color: 'text-red-500',
        icon: <XCircle size={14} />,
      };
    case 'جاري':
      return {
        color: 'text-[#1769aa]',
        icon: <RotateCw size={14} />,
      };
    default:
      return {
        color: 'text-gray-500',
        icon: <RotateCw size={14} />,
      };
  }
};

const getDeliveryStatusData = (row) => {
  if (row.delivery_status === 'received') {
    return {
      color: 'text-green-600',
      icon: <CheckCircle size={14} />,
      label: 'مستلم',
    };
  }

  if (row.delivery_status === 'not_received') {
    return {
      color: 'text-amber-600',
      icon: <RotateCw size={14} />,
      label: 'لم يستلم',
    };
  }

  const fallback = getStatusData(row.status);

  return {
    ...fallback,
    label: row.status || '-',
  };
};

const DetailRow = ({ label, value }) => (
  <div className="flex items-center justify-between gap-3 rounded-xl bg-white/10 px-3 py-2 text-sm">
    <span className="font-semibold text-white/75">{label}</span>
    <span className="font-bold text-white text-left">{value || '-'}</span>
  </div>
);

const BeneficiaryHomePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [beneficiaryData, setBeneficiaryData] = useState(defaultBeneficiaryData);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let isMounted = true;

    api.get('/dashboard/beneficiary')
      .then((response) => {
        if (!isMounted) return;
        setBeneficiaryData(normalizeBeneficiaryData(response.data));
        setLoadError('');
      })
      .catch((error) => {
        if (!isMounted) return;

        console.error(error);
        setLoadError(
          error.response?.data?.message
          || 'تعذر تحميل بيانات الصفحة الرئيسية. يرجى المحاولة مرة أخرى.'
        );
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-bold">
        جاري تحميل البيانات...
      </div>
    );
  }

  const delegateName =
    beneficiaryData.delegate.name
    || beneficiaryData.upcoming_appointment.delegate_name
    || '-';
  const hasUpcomingContext = Boolean(
    beneficiaryData.upcoming_appointment.project_name
    || beneficiaryData.upcoming_appointment.location
    || beneficiaryData.upcoming_appointment.delegate_name
    || beneficiaryData.delegate.id
  );
  const upcomingMessage = beneficiaryData.upcoming_appointment.in_next_list
    ? 'تم إدراج اسمك في قائمة الموعد القادم.'
    : hasUpcomingContext
      ? 'تم تخصيص المساعدة لك وسيتم تحديد الموعد النهائي قريبًا.'
      : 'لم يتم إدراج اسمك في قائمة موعد قادم حتى الآن.';
  const upcomingDate =
    beneficiaryData.upcoming_appointment.date
    || beneficiaryData.latest_request.date
    || (hasUpcomingContext ? 'بانتظار تحديد الموعد' : '-');

  const familyCanAddMore = beneficiaryData.family_summary.can_add_more_members;

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };
  const getNavButtonClass = (path) => {
    const isActive = location.pathname === path;

    return [
      'rounded-full px-4 py-2 text-sm font-bold transition cursor-pointer',
      isActive
        ? 'bg-white text-[#0b4f86] shadow-sm'
        : 'text-white/85 hover:bg-white/10 hover:text-white',
    ].join(' ');
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#e8f0f8] font-sans text-[#2c4e4b] flex flex-col"
    >
      <nav
        className="bg-[#1769aa] text-white p-4 flex justify-between items-center shadow-lg"
        dir="ltr"
      >
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-white/10 rounded-full cursor-pointer"
        >
          <ArrowLeft size={24} />
        </button>

        <div className="hidden md:flex items-center gap-2 rounded-full bg-white/10 px-2 py-2 text-sm font-medium shadow-inner">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-full border border-[#f7c1c1] bg-[#fef2f2] px-4 py-2 font-bold text-[#9f1239] shadow-sm transition hover:bg-[#ffe4e6] cursor-pointer"
          >
            <LogOut size={16} />
            <span className="text-sm">{'\u062a\u0633\u062c\u064a\u0644 \u062e\u0631\u0648\u062c'}</span>
          </button>

          <div className="hidden mx-1 h-6 w-px bg-white/20" />
          <button
            onClick={() => navigate('/beneficiary/account-settings')}
            className={`order-3 ${getNavButtonClass('/beneficiary/account-settings')}`}
          >
            الحساب
          </button>

          <button
            onClick={() => navigate('/beneficiary/profile')}
            className={`order-2 ${getNavButtonClass('/beneficiary/profile')}`}
          >
            البروفايل
          </button>

          <button
            onClick={() => navigate('/beneficiary/home')}
            className={`order-1 ${getNavButtonClass('/beneficiary/home')}`}
          >
            الرئيسية
          </button>

          <div className="hidden mx-1 h-6 w-px bg-white/20" />

          <button
            onClick={handleLogout}
            className="hidden flex items-center gap-2 rounded-full border border-[#f7c1c1] bg-[#fef2f2] px-4 py-2 font-bold text-[#9f1239] shadow-sm transition hover:bg-[#ffe4e6] cursor-pointer"
          >
            <LogOut size={16} />
            تسجيل خروج
          </button>
        </div>

        <div className="flex items-center gap-2">
          <NotificationBellButton
            onClick={() => navigate('/beneficiary/notifications')}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:bg-white/15"
          />
          <h1 className="text-xl font-bold">الصفحة الرئيسية</h1>

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-black/5">
            <img
              src={logo}
              alt="logo"
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 space-y-6">
        {loadError && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-medium">
            {loadError}
          </div>
        )}

        <section className="bg-gradient-to-r from-[#a8c3bd] to-[#c8d8e7] rounded-2xl p-8 text-center relative overflow-hidden shadow-inner border border-white/40">
          <div className="absolute top-2 right-2 opacity-10 text-[10px] text-right leading-tight select-none max-w-xs">
            جسر الدعم، أنت لست مجرد مستفيد، بل شريك في بناء مجتمع متكافل.
            صممنا هذه المنصة لنضمن وصول الدعم إليك بكل كرامة وخصوصية.
          </div>

          <div className="absolute top-2 left-2 opacity-10 text-[10px] text-left leading-tight select-none max-w-xs">
            إليك بكل كرامة وخصوصية
          </div>

          <h2 className="text-2xl font-bold mb-6">
            مرحبًا .. {beneficiaryData.full_name}
          </h2>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => navigate('/beneficiary/account-settings')}
              className="bg-[#1769aa] text-white px-8 py-2 rounded-lg hover:bg-[#0b4f86] transition shadow-md cursor-pointer"
            >
              تعديل الحساب
            </button>

            <button
              onClick={() => navigate('/beneficiary/profile')}
              className="border border-[#1769aa] text-[#1769aa] px-8 py-2 rounded-lg hover:bg-white/20 transition cursor-pointer"
            >
              البروفايل الشخصي
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="bg-[#c8d8e7] rounded-2xl p-5 shadow-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">حالة الحساب</h3>

              <div className="flex items-center gap-1 text-green-600 font-bold text-sm">
                <ShieldCheck size={18} />
                {beneficiaryData.account_status.status || '-'}
              </div>
            </div>

            <BeneficiaryQRCard
              token={beneficiaryData.account_status.qr_token}
              active={beneficiaryData.account_status.qr_active}
              status={beneficiaryData.account_status.raw_status}
              beneficiaryName={beneficiaryData.full_name}
              size={96}
            />
          </div>

          <div className="bg-[#0b4f86] text-white rounded-2xl p-5 shadow-md space-y-3">
            <h3 className="font-bold text-lg">آخر طلب</h3>

            <DetailRow
              label="نوع المساعدة"
              value={beneficiaryData.latest_request.type || 'لا يوجد'}
            />

            <DetailRow
              label="التاريخ"
              value={beneficiaryData.latest_request.date || '-'}
            />

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-xl bg-emerald-50 px-3 py-3 text-center text-emerald-700">
                <p className="text-xs font-semibold">مستلم</p>
                <p className="text-xl font-bold">
                  {beneficiaryData.delivery_summary.received_count}
                </p>
              </div>

              <div className="rounded-xl bg-amber-50 px-3 py-3 text-center text-amber-700">
                <p className="text-xs font-semibold">لم يستلم</p>
                <p className="text-xl font-bold">
                  {beneficiaryData.delivery_summary.pending_count}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#0b4f86] text-white rounded-2xl p-5 shadow-md space-y-3">
            <div className="flex items-center gap-2">
              <CalendarDays size={18} />
              <h3 className="font-bold text-lg">الموعد القادم</h3>
            </div>

            <div className="rounded-xl bg-white/10 px-3 py-3 text-sm font-semibold leading-6">
              {upcomingMessage}
            </div>

            <DetailRow
              label="التاريخ"
              value={upcomingDate}
            />

            <DetailRow
              label="الوقت"
              value={beneficiaryData.upcoming_appointment.time || (hasUpcomingContext ? 'سيتم تحديد الوقت لاحقًا' : '-')}
            />

            <DetailRow
              label="الموقع"
              value={beneficiaryData.upcoming_appointment.location || '-'}
            />

            <DetailRow
              label="المشروع"
              value={beneficiaryData.upcoming_appointment.project_name || '-'}
            />

            <DetailRow
              label="المندوب"
              value={beneficiaryData.upcoming_appointment.delegate_name || delegateName}
            />
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#c8d8e7]/40 rounded-2xl p-6 border border-white/50">
            <div className="flex flex-col gap-3 mb-6 md:flex-row md:items-center md:justify-between">
              <h3 className="font-bold text-2xl text-right">سجل المساعدات</h3>

              <div className="flex flex-wrap gap-2">
                <div className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
                  مستلم: {beneficiaryData.delivery_summary.received_count}
                </div>

                <div className="rounded-full bg-amber-50 px-4 py-2 text-sm font-bold text-amber-700">
                  لم يستلم: {beneficiaryData.delivery_summary.pending_count}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="ui-table w-full text-right border-separate border-spacing-y-2 min-w-[520px]">
                <thead className="text-gray-600 font-bold text-sm">
                  <tr>
                    <th className="pb-3 px-2">التاريخ</th>
                    <th className="pb-3 px-2">نوع المساعدة</th>
                    <th className="pb-3 px-2">الحالة</th>
                  </tr>
                </thead>

                <tbody className="text-sm">
                  {beneficiaryData.aid_history.length === 0 && (
                    <tr className="bg-white shadow-sm">
                      <td colSpan="3" className="rounded-xl px-4 py-8 text-center text-gray-500">
                        لا توجد مساعدات مرتبطة بحسابك حاليًا.
                      </td>
                    </tr>
                  )}

                  {beneficiaryData.aid_history.map((row) => {
                    const statusData = getDeliveryStatusData(row);

                    return (
                      <tr
                        key={row.id}
                        className="bg-white shadow-sm cursor-pointer transition hover:bg-[#f7faff]"
                        onClick={() => navigate(`/beneficiary/aid-history/${row.id}`)}
                      >
                        <td className="py-4 px-4 rounded-r-xl">
                          {row.date || '-'}
                        </td>

                        <td className="py-4 px-4 font-medium">
                          <div className="flex flex-col gap-1">
                            <span>{row.type || '-'}</span>
                            {row.project_name && (
                              <span className="text-xs font-semibold text-gray-500">
                                {row.project_name}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-4 px-4 rounded-l-xl">
                          <div className={`flex items-center gap-1 font-bold ${statusData.color}`}>
                            {statusData.icon}
                            {statusData.label}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={() => navigate('/beneficiary/aid-history')}
                className="bg-[#1769aa] text-white px-12 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-[#0b4f86] cursor-pointer"
              >
                عرض الكل
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#0b4f86] rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2 mb-2 text-white">
              <Newspaper size={22} />
              <h3 className="font-bold text-xl">آخر الأخبار</h3>
            </div>

            {beneficiaryData.latest_news.length === 0 && (
              <div className="bg-white/10 border border-white/20 rounded-xl p-4 text-white text-sm">
                لا توجد أخبار جديدة حاليًا.
              </div>
            )}

            {beneficiaryData.latest_news.map((item) => (
              <div
                key={item.id}
                className={`bg-white p-4 rounded-xl flex gap-3 relative shadow-md ${
                  item.important ? 'border-2 border-red-500' : ''
                }`}
              >
                {item.important && (
                  <div className="absolute top-[-4px] right-[-4px] w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>
                )}

                <div className="bg-gray-100 p-2 rounded-full h-fit">
                  {(item.type === 'news' || item.type === 'notification') && <Bell size={18} />}
                  {item.type === 'message' && <MessageSquare size={18} />}
                  {item.type === 'location' && <MapPin size={18} />}
                </div>

                <div>
                  {item.title && (
                    <h4 className="text-sm font-bold mb-1">{item.title}</h4>
                  )}

                  <p className="text-sm font-medium">{item.message}</p>

                  <span className="text-[10px] text-gray-400">
                    {item.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#c8d8e7]/40 rounded-2xl p-6 border border-white/50">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2 text-[#0b4f86]">
              <Users size={28} />
              <h3 className="font-bold text-2xl">أفراد العائلة المشمولين</h3>
            </div>

            <button
              onClick={() => navigate('/beneficiary/family-members')}
              className="bg-[#1769aa] text-white px-4 py-1.5 rounded-lg text-sm font-medium shadow-sm cursor-pointer"
            >
              تعديل الأفراد
            </button>
          </div>

          <div className="mb-6 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#0b4f86]">
            {`عدد الأسرة الكلي ${beneficiaryData.family_summary.declared_family_size}. تمت إضافة ${beneficiaryData.family_summary.registered_family_members_count} من أصل ${beneficiaryData.family_summary.allowed_additional_members} أفراد إضافيين. المتبقي ${beneficiaryData.family_summary.remaining_member_slots}.`}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {beneficiaryData.family_members.map((member) => (
              <div
                key={member.id}
                className="bg-[#0b4f86] text-white p-5 rounded-2xl flex items-center justify-between shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-3 rounded-full flex items-center justify-center flex-shrink-0">
                    <User size={22} />
                  </div>

                  <div className="text-right">
                    <p className="font-bold">
                      {member.full_name} ({member.relation})
                    </p>

                    <p className="text-xs opacity-70 mt-1 tracking-wider">
                      {member.identity_number}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/beneficiary/family-member/${member.id}`)}
                  className="text-sm underline underline-offset-4 hover:text-gray-200 flex-shrink-0"
                >
                  عرض
                </button>
              </div>
            ))}

            <div className="md:col-span-2 bg-white rounded-2xl p-4 border-2 border-dashed border-[#0b4f86]/30 flex justify-center">
              <button
                onClick={() => {
                  if (familyCanAddMore) {
                    navigate('/beneficiary/family-registration');
                  }
                }}
                disabled={!familyCanAddMore}
                className={`flex items-center gap-2 font-bold transition ${
                  familyCanAddMore
                    ? 'text-[#0b4f86] hover:opacity-80'
                    : 'text-gray-400 cursor-not-allowed'
                }`}
              >
                <PlusCircle size={22} />
                إضافة فرد جديد
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#0b4f86] text-white py-5 text-center text-sm">
        بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى مراحل معايير الخصوصية
      </footer>
    </div>
  );
};

export default BeneficiaryHomePage;
