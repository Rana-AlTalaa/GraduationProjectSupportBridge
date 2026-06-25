import { AlertTriangle, CheckCircle2, Loader2, X } from 'lucide-react';

const AdminActionModal = ({
  open,
  title,
  description,
  children,
  confirmLabel = 'حفظ',
  cancelLabel = 'إلغاء',
  confirmTone = 'primary',
  loading = false,
  onConfirm,
  onClose,
}) => {
  if (!open) return null;

  const toneStyles = {
    danger: {
      icon: <AlertTriangle size={22} />,
      iconWrap: 'bg-red-50 text-red-600 ring-red-100',
      title: 'text-red-700',
      confirm: 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-500',
    },
    primary: {
      icon: <CheckCircle2 size={22} />,
      iconWrap: 'bg-[#E6F7F4] text-[#005F54] ring-[#c9ece6]',
      title: 'text-[#005F54]',
      confirm: 'bg-[#005F54] hover:bg-[#004d44] focus-visible:ring-[#005F54]',
    },
  };

  const tone = toneStyles[confirmTone] || toneStyles.primary;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm" dir="rtl">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5">
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 bg-[#F8FBFA] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-4 ${tone.iconWrap}`}>
              {tone.icon}
            </div>

            <div>
              <h3 className={`text-lg font-bold ${tone.title}`}>{title}</h3>
              {description && (
                <p className="mt-1 text-sm leading-6 text-gray-500">{description}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-full p-2 text-gray-500 transition hover:bg-white hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="إغلاق"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5">
          {children}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel}
          </button>

          {onConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 ${tone.confirm}`}
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? 'جاري التنفيذ...' : confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminActionModal;
