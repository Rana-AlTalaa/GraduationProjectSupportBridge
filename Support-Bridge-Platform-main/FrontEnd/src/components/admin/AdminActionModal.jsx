import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';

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
  const danger = confirmTone === 'danger';
  const footer = (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <Button variant="secondary" onClick={onClose} disabled={loading}>{cancelLabel}</Button>
      {onConfirm && (
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
          {loading ? 'جاري التنفيذ...' : confirmLabel}
        </Button>
      )}
    </div>
  );

  return (
    <Modal
      open={open}
      title={title}
      description={description}
      icon={danger ? <AlertTriangle size={22} className="text-red-600" /> : <CheckCircle2 size={22} />}
      onClose={onClose}
      busy={loading}
      footer={footer}
    >
      <div className="space-y-4">{children}</div>
    </Modal>
  );
};

export default AdminActionModal;