import { AlertCircle, Inbox, Loader2 } from 'lucide-react';
import Button from './Button';

const icons = {
  loading: Loader2,
  error: AlertCircle,
  empty: Inbox,
};

const PageState = ({ type = 'loading', title, description, actionLabel, onAction, compact = false }) => {
  const Icon = icons[type] || icons.loading;
  const fallbackTitle = type === 'loading' ? 'جاري تحميل البيانات...' : type === 'error' ? 'تعذر تحميل البيانات' : 'لا توجد بيانات لعرضها';

  return (
    <div className={`flex w-full items-center justify-center px-4 ${compact ? 'py-10' : 'min-h-[50vh] py-16'}`} dir="rtl" role={type === 'error' ? 'alert' : 'status'}>
      <div className="ui-card flex w-full max-w-md flex-col items-center p-7 text-center">
        <span className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${type === 'error' ? 'bg-red-50 text-red-600' : 'bg-[#eaf4fd] text-[#0875d1]'}`}>
          <Icon size={27} className={type === 'loading' ? 'animate-spin' : ''} />
        </span>
        <h2 className="text-base font-extrabold text-[#143a5c] md:text-lg">{title || fallbackTitle}</h2>
        {description && <p className="mt-2 text-sm leading-6 text-[#60758a]">{description}</p>}
        {actionLabel && onAction && <Button className="mt-5" onClick={onAction}>{actionLabel}</Button>}
      </div>
    </div>
  );
};

export default PageState;