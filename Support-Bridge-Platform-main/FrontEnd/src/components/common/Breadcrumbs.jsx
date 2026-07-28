import { ChevronLeft, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const labels = {
  admin: 'الإدارة العامة',
  associations: 'المؤسسات',
  beneficiary: 'المستفيد',
  delegate: 'المندوب',
  dashboard: 'الرئيسية',
  beneficiaries: 'المستفيدون',
  delegates: 'المناديب',
  settings: 'الإعدادات',
  notifications: 'الإشعارات',
  profile: 'الملف الشخصي',
  'family-members': 'أفراد العائلة',
  'family-member': 'تفاصيل فرد العائلة',
  'account-settings': 'إعدادات الحساب',
  'aid-history': 'سجل المساعدات',
  feedback: 'التقييم',
  scanner: 'مسح رمز QR',
  'scanner-result': 'نتيجة المسح',
  report: 'إصدار تقرير',
  institution: 'المؤسسة',
  'followed-institution': 'المؤسسة المتابعة',
  'beneficiary-report': 'تقرير المستفيد',
  'beneficiary-profile': 'ملف المستفيد',
  'select-beneficiaries': 'اختيار المستفيدين',
  'request-status': 'حالة الطلب',
  'create-project': 'إنشاء مشروع',
  project: 'تفاصيل المشروع',
  edit: 'تعديل',
  'waiting-delegate': 'انتظار المندوب',
  'add-delegate': 'إضافة مندوب',
  'aid-management': 'إدارة المساعدات',
  'rejected-requests': 'الطلبات المرفوضة',
};

const isIdentifier = (segment) => /^\d+$/.test(segment) || /^[0-9a-f-]{16,}$/i.test(segment);

const Breadcrumbs = ({ homePath, homeLabel = 'الرئيسية', className = '' }) => {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);
  const visible = segments.slice(1).filter((segment) => !isIdentifier(segment));

  return (
    <nav aria-label="مسار التنقل" className={`border-b border-[#d8e3ee] bg-white/95 px-4 py-2 shadow-sm backdrop-blur ${className}`} dir="rtl">
      <ol className="mx-auto flex w-full max-w-[1600px] items-center gap-1.5 overflow-x-auto whitespace-nowrap text-xs text-[#60758a] sm:text-sm">
        <li>
          <Link to={homePath} className="flex items-center gap-1.5 rounded-lg px-2 py-1 font-bold text-[#0b4f86] hover:bg-[#eaf4fd]">
            <Home size={15} />
            <span>{homeLabel}</span>
          </Link>
        </li>
        {visible.filter((segment) => segment !== 'dashboard').map((segment, index, array) => (
          <li key={`${segment}-${index}`} className="flex items-center gap-1.5">
            <ChevronLeft size={14} className="text-[#aec5da]" />
            <span className={index === array.length - 1 ? 'font-bold text-[#143a5c]' : ''}>
              {labels[segment] || decodeURIComponent(segment)}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;