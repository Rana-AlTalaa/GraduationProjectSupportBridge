import { useState, useEffect } from 'react';
import { Outlet , useNavigate } from 'react-router-dom';

const Toggle = ({ enabled, setEnabled }) => (
  <button
    onClick={() => setEnabled(!enabled)}
    className={`relative w-14 h-7 flex items-center rounded-full transition-colors duration-300
      ${enabled ? 'bg-[#005c4b]' : 'bg-gray-300'}`}
  >
    <span
      className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-md
        transition-all duration-300
        ${enabled ? 'translate-x-7' : 'translate-x-0'}`}
    />
  </button>
);

const Section = ({ title, children }) => (
  <section className="bg-[#cdd8d6] rounded-2xl shadow-sm overflow-hidden">

    <div className="bg-[#005c4b] px-5 py-3">

      <h2 className="text-white font-bold text-lg text-right">
        {title}
      </h2>

    </div>

    <div className="p-5 space-y-4">
      {children}
    </div>

  </section>
);

export default function DelegateSettings() {

  const navigate = useNavigate();

  
  const [settings, setSettings] = useState({

    currentPassword: "42158",

    notifications: {
      email: true,
      sms: true,
    },

    security: {
      passwordEnabled: true,
    },

  });

  
  const [emailNotif, setEmailNotif] = useState(false);
  const [smsNotif, setSmsNotif] = useState(false);
  const [passwordEnabled, setPasswordEnabled] = useState(false);

  
  useEffect(() => {

    setEmailNotif(settings.notifications.email);
    setSmsNotif(settings.notifications.sms);
    setPasswordEnabled(settings.security.passwordEnabled);

  }, [settings]);

  return (

    <div className="bg-gray-100 font-sans" dir="rtl">

      {/* Header */}
      <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-gray-100">
      </header>

      {/* Title */}
      <div className="bg-[#005c4b] text-white py-10 px-4 text-center">

        <h1 className="text-3xl font-bold mb-3">
          إعدادات الحساب
        </h1>

        <p className="text-sm opacity-90">
          إدارة تفضيلات الحساب والأمان والتنبيهات
        </p>

      </div>

      {/* Main */}
      <main className="max-w-lg mx-auto px-4 py-10 pb-20 space-y-5">

        {/* Password */}
        <Section title="كود الدخول">

          <div className="flex justify-between items-center">

            <div className="text-right">

              <p className="text-sm text-gray-600">
                كلمة المرور الحالية
              </p>

              <p className="text-2xl font-bold">
                {settings.currentPassword}
              </p>

            </div>

            <Toggle
              enabled={passwordEnabled}
              setEnabled={setPasswordEnabled}
            />

          </div>

        </Section>

        {/* Notifications */}
        <Section title="تفضيلات التنبيهات">

          <div className="flex justify-between items-center">

            <span>تنبيهات البريد الإلكتروني</span>

            <Toggle
              enabled={emailNotif}
              setEnabled={setEmailNotif}
            />

          </div>

          <div className="flex justify-between items-center">

            <span>الرسائل النصية</span>

            <Toggle
              enabled={smsNotif}
              setEnabled={setSmsNotif}
            />

          </div>

        </Section>

        {/* Privacy & Security */}
        <Section title="الخصوصية والأمان">

          <div className="flex gap-3 justify-between">

            {/* Logout */}
            <button
              onClick={() => navigate("/login")}
              className="flex-1 bg-[#24A996] text-white text-sm font-bold py-2.5 rounded-lg hover:opacity-90 transition cursor-pointer"
            >
              تسجيل الخروج
            </button>

            {/* Delete Account */}
            <button
              onClick={() => navigate("/")}
              className="flex-1 bg-white border border-[#24A996] text-[#24A996] text-sm font-bold py-2.5 rounded-lg hover:bg-[#e9f7f5] transition cursor-pointer"
            >
              حذف الحساب
            </button>

          </div>

        </Section>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-10">
      </footer>

      <Outlet />

    </div>
  );
}
