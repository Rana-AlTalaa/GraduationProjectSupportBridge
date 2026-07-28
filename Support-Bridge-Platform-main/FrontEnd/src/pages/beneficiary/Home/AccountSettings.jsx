import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { AUTH_STORAGE_KEYS, clearSession } from '../../../lib/auth';
import AdminActionModal from '../../../components/admin/AdminActionModal';

/* =========================================
   API ENDPOINTS
========================================= */
const API = {
  UPDATE_PASSWORD: '/api/beneficiary/change-password',
  UPDATE_NOTIFICATIONS: '/api/beneficiary/notification-settings',
  DELETE_ACCOUNT: '/api/beneficiary/delete-account',
  LOGOUT: '/api/auth/logout',
};

/* =========================================
   TOGGLE COMPONENT
========================================= */
const Toggle = ({ enabled, setEnabled }) => (
  <button
    type="button"
    onClick={() => setEnabled(!enabled)}
    className={`relative w-14 h-7 flex items-center rounded-full transition-colors duration-300 ${
      enabled ? 'bg-[#0b4f86]' : 'bg-gray-300'
    }`}
  >
    <span
      className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-md transition-all duration-300 ${
        enabled ? 'translate-x-7' : 'translate-x-0'
      }`}
    />
  </button>
);

/* =========================================
   SECTION COMPONENT
========================================= */
const Section = ({ title, children }) => (
  <section className="bg-[#cdd8d6] rounded-2xl shadow-sm overflow-hidden">
    <div className="bg-[#0b4f86] px-5 py-3">
      <h2 className="text-white font-bold text-lg text-right">{title}</h2>
    </div>

    <div className="p-5 space-y-4">{children}</div>
  </section>
);

/* =========================================
   PASSWORD INPUT
========================================= */
const PasswordInput = ({
  label,
  name,
  value,
  onChange,
}) => {
  const [show, setShow] = useState(false);

  return (
    <div className="space-y-1">
      <label className="text-sm text-gray-600 text-right block">
        {label}
      </label>

      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          autoComplete="off"
          className="w-full bg-[#e8f0ee] rounded-xl px-4 py-3 pl-10 outline-none focus:ring-2 focus:ring-[#0b4f86] text-right"
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
};

/* =========================================
   MAIN COMPONENT
========================================= */
export default function DelegateSettings() {
  const navigate = useNavigate();

  /* =========================================
     STATES
  ========================================= */
  const [loading, setLoading] = useState(false);
  const [messageModal, setMessageModal] = useState({
    open: false,
    title: '',
    description: '',
  });
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  /* Password Form */
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_new_password: '',
  });

  /* Notification Settings */
  const [notifications, setNotifications] = useState({
    email_notifications: true,
    sms_notifications: true,
  });

  /* =========================================
     HANDLE PASSWORD INPUT
  ========================================= */
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================================
     UPDATE PASSWORD
  ========================================= */
  const handleUpdatePassword = async () => {
    try {
      setLoading(true);

      if (
        passwordData.new_password !==
        passwordData.confirm_new_password
      ) {
        setMessageModal({
          open: true,
          title: 'خطأ في كلمة المرور',
          description: 'كلمة المرور غير متطابقة.',
        });
        return;
      }

      const response = await fetch(API.UPDATE_PASSWORD, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem(AUTH_STORAGE_KEYS.token)}`,
        },

        body: JSON.stringify(passwordData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'حدث خطأ');
      }

      setMessageModal({
        open: true,
        title: 'تم التحديث',
        description: 'تم تحديث كلمة المرور بنجاح.',
      });

      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_new_password: '',
      });

    } catch (error) {
      console.error(error);
      setMessageModal({
        open: true,
        title: 'تعذر التحديث',
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  /* =========================================
     UPDATE NOTIFICATIONS
  ========================================= */
  const updateNotificationSettings = async (updatedData) => {
    try {
      await fetch(API.UPDATE_NOTIFICATIONS, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem(AUTH_STORAGE_KEYS.token)}`,
        },

        body: JSON.stringify(updatedData),
      });
    } catch (error) {
      console.error(error);
    }
  };

  /* =========================================
     HANDLE EMAIL TOGGLE
  ========================================= */
  const handleEmailToggle = () => {
    const updated = {
      ...notifications,
      email_notifications:
        !notifications.email_notifications,
    };

    setNotifications(updated);
    updateNotificationSettings(updated);
  };

  /* =========================================
     HANDLE SMS TOGGLE
  ========================================= */
  const handleSmsToggle = () => {
    const updated = {
      ...notifications,
      sms_notifications:
        !notifications.sms_notifications,
    };

    setNotifications(updated);
    updateNotificationSettings(updated);
  };

  /* =========================================
     DELETE ACCOUNT
  ========================================= */
  const handleDeleteAccount = async () => {
    try {
      setLoading(true);

      const response = await fetch(API.DELETE_ACCOUNT, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem(AUTH_STORAGE_KEYS.token)}`,
        },
      });

      if (!response.ok) {
        throw new Error('فشل حذف الحساب');
      }

      clearSession();

      navigate('/');

    } catch (error) {
      console.error(error);
      setMessageModal({
        open: true,
        title: 'تعذر حذف الحساب',
        description: error.message,
      });
    } finally {
      setLoading(false);
      setDeleteModalOpen(false);
    }
  };

  /* =========================================
     LOGOUT
  ========================================= */
  const handleLogout = async () => {
    try {
      await fetch(API.LOGOUT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem(AUTH_STORAGE_KEYS.token)}`,
        },
      });

      clearSession();

      navigate('/login');

    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="bg-gray-100 font-sans" dir="rtl">

      {/* HEADER */}
      <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-gray-100" />

      {/* HERO */}
      <div className="bg-[#0b4f86] text-white py-10 px-4 text-center">
        <h1 className="text-3xl font-bold mb-3">
          إعدادات الحساب
        </h1>

        <p className="text-sm opacity-90">
          إدارة تفضيلات الحساب والأمان والتنبيهات
        </p>
      </div>

      {/* MAIN */}
      <main className="max-w-lg mx-auto px-4 py-10 pb-20 space-y-5">

        {/* PASSWORD */}
        <Section title="تغيير كلمة المرور">
          <div className="space-y-4">

            <PasswordInput
              label="كلمة المرور الحالية"
              name="current_password"
              value={passwordData.current_password}
              onChange={handlePasswordChange}
            />

            <div className="grid grid-cols-2 gap-3">

              <PasswordInput
                label="تأكيد كلمة المرور الجديدة"
                name="confirm_new_password"
                value={passwordData.confirm_new_password}
                onChange={handlePasswordChange}
              />

              <PasswordInput
                label="كلمة المرور الجديدة"
                name="new_password"
                value={passwordData.new_password}
                onChange={handlePasswordChange}
              />

            </div>

            <div className="flex justify-center pt-2">
              <button
                onClick={handleUpdatePassword}
                disabled={loading}
                className="bg-[#0875d1] text-white px-8 py-2.5 rounded-xl font-bold text-sm hover:opacity-90 transition cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? 'جاري التحديث...'
                  : 'تحديث كلمة المرور'}
              </button>
            </div>

          </div>
        </Section>

        {/* NOTIFICATIONS */}
        <Section title="تفضيلات التنبيهات">

          <div className="flex justify-between items-center">
            <span>تنبيهات البريد الإلكتروني</span>

            <Toggle
              enabled={notifications.email_notifications}
              setEnabled={handleEmailToggle}
            />
          </div>

          <div className="flex justify-between items-center">
            <span>الرسائل النصية</span>

            <Toggle
              enabled={notifications.sms_notifications}
              setEnabled={handleSmsToggle}
            />
          </div>

        </Section>

        {/* PRIVACY */}
        <Section title="الخصوصية والأمان">

          <div className="flex gap-3 justify-between">

            <button
              onClick={handleLogout}
              className="flex-1 bg-[#0875d1] text-white text-sm font-bold py-2.5 rounded-lg hover:opacity-90 transition cursor-pointer"
            >
              تسجيل الخروج
            </button>

            <button
              onClick={() => setDeleteModalOpen(true)}
              className="flex-1 bg-white border border-[#0875d1] text-[#0875d1] text-sm font-bold py-2.5 rounded-lg hover:bg-[#e9f7f5] transition cursor-pointer"
            >
              حذف الحساب
            </button>

          </div>

        </Section>

      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t mt-10" />

      <AdminActionModal
        open={messageModal.open}
        title={messageModal.title}
        description={messageModal.description}
        confirmLabel="حسناً"
        onConfirm={() => setMessageModal({ open: false, title: '', description: '' })}
        onClose={() => setMessageModal({ open: false, title: '', description: '' })}
      />

      <AdminActionModal
        open={deleteModalOpen}
        title="حذف الحساب"
        description="هل أنت متأكد من حذف الحساب؟ لا يمكن التراجع عن هذه العملية."
        confirmLabel="حذف الحساب"
        confirmTone="danger"
        loading={loading}
        onConfirm={handleDeleteAccount}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
