import React, { useEffect, useState } from 'react';
import {
  Globe,
  ShieldCheck,
  Camera,
  ChevronDown,
} from 'lucide-react';

import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminTopNav from '../../components/admin/AdminTopNav';
import AdminActionModal from '../../components/admin/AdminActionModal';
import api from '../../lib/api';
import { updateSessionUser } from '../../lib/auth';
import { fileToDataUrl, isAllowedProfileImage, prepareImageUpload, PROFILE_UPLOAD_OPTIONS, uploadErrorMessage } from '../../lib/uploads';

const InputField = ({
  label,
  value,
  onChange,
  type = 'text',
  name,
}) => (
  <div className="space-y-1 text-right">
    <label className="text-[10px] font-bold text-[#004d40] opacity-80">
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value || ''}
      onChange={onChange}
      className="w-full bg-[#8fb6b1]/40 border-none rounded-xl py-3 px-4 text-sm text-[#004d40] text-right outline-none"
    />
  </div>
);

const Checkbox = ({ label, checked, onChange }) => (
  <label className="flex items-center justify-between w-full cursor-pointer">
    <span className="text-xs text-right">{label}</span>
    <input type="checkbox" checked={checked} onChange={onChange} className="w-4 h-4 accent-[#26a69a]" />
  </label>
);

const Toggle = ({ checked, onChange }) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input type="checkbox" checked={checked} onChange={onChange} className="sr-only peer" />
    <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#004d40]"></div>
  </label>
);

const AdminSettings = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [messageModal, setMessageModal] = useState({ open: false, title: '', description: '' });
  const [profileImage, setProfileImage] = useState('');
  const [profileImageFailed, setProfileImageFailed] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    bio: '',
    currentPassword: '',
    newPassword: '',
    timezone: 'غزة',
    language: 'العربية',
    twoFactorEnabled: false,
    notifications: {
      email: false,
      sms: false,
      platform: false,
    },
  });

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/me');
      const data = res.data.user || {};

      // Debug helper: تأكد من شكل الداتا الراجعة من السيرفر
      // افتح الـ Console وشوف هل name/email/bio موجودين فعلاً
      console.log('auth/me response:', data);

      setFormData((prev) => ({
        ...prev,
        fullName: data.name || '',
        email: data.email || '',
        bio: data.bio || '',
        currentPassword: '',
        newPassword: '',
        timezone: data.timezone || 'غزة',
        language: data.language || 'العربية',
        twoFactorEnabled: data.twoFactorEnabled || false,
        notifications: {
          email: data.notifications?.email || false,
          sms: data.notifications?.sms || false,
          platform: data.notifications?.platform || false,
        },
      }));
      setProfileImage(data.avatar_url || '');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    setProfileImageFailed(false);
  }, [profileImage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNotificationChange = (key) => {
    setFormData((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: !prev.notifications[key] },
    }));
  };

  const handleImageUpload = async (e) => {
    try {
      const file = e.target.files[0];
      if (!file) return;
      if (!isAllowedProfileImage(file)) {
        setMessageModal({ open: true, title: 'صيغة غير مدعومة', description: 'يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP.' });
        e.target.value = '';
        return;
      }
      const uploadFile = await prepareImageUpload(file, PROFILE_UPLOAD_OPTIONS);
      const imageData = await fileToDataUrl(uploadFile);
      const res = await api.post('/upload/profile-image', {
        image_data: imageData,
        image_name: uploadFile.name,
      });
      setProfileImage(res.data.image);
      updateSessionUser(res.data.user || { avatar_url: res.data.avatar_url || res.data.image });
    } catch (error) {
      console.error(error);
      setMessageModal({ open: true, title: 'تعذر رفع الصورة', description: uploadErrorMessage(error, 'تعذر رفع الصورة الشخصية.') });
    } finally {
      e.target.value = '';
    }
  };

  // =========================
  // SAVE SETTINGS
  // =========================
  const handleSave = async () => {
    try {
      setSaving(true);

      const wantsPasswordChange = formData.currentPassword || formData.newPassword;

      // تحقق محلي قبل الإرسال - يمنع طلبات فاشلة بسبب أخطاء بديهية
      if (wantsPasswordChange) {
        if (!formData.currentPassword || !formData.newPassword) {
          setMessageModal({
            open: true,
            title: 'تنبيه',
            description: 'لتغيير كلمة المرور، يجب تعبئة كلمة المرور الحالية والجديدة معًا.',
          });
          return;
        }
        if (formData.newPassword.length < 8) {
          setMessageModal({
            open: true,
            title: 'تنبيه',
            description: 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.',
          });
          return;
        }
      }

      const payload = {
        name: formData.fullName,
        email: formData.email,
        bio: formData.bio,
      };

      if (wantsPasswordChange) {
        payload.current_password = formData.currentPassword;
        payload.new_password = formData.newPassword;
      }

      const res = await api.put('/auth/update-profile', payload);

      const updatedUser = res.data.user || {};
      updateSessionUser(updatedUser);

      // اعرض القيم اللي رجعت من السيرفر فورًا بدون انتظار reload
      setFormData((prev) => ({
        ...prev,
        fullName: updatedUser.name ?? prev.fullName,
        email: updatedUser.email ?? prev.email,
        bio: updatedUser.bio ?? prev.bio,
        currentPassword: '',
        newPassword: '',
      }));

      // إعادة الجلب من السيرفر للتأكد من تطابق ما يظهر مع ما تم حفظه فعليًا
      await fetchSettings();

      setMessageModal({ open: true, title: 'تم الحفظ', description: 'تم حفظ الإعدادات بنجاح.' });
    } catch (error) {
      console.error('update-profile error:', error.response?.data || error.message);

      const apiData = error.response?.data;
      const firstFieldError = apiData?.errors
        ? Object.values(apiData.errors)[0]?.[0]
        : null;
      const errorMessage = firstFieldError || apiData?.message || 'حدث خطأ أثناء الحفظ، يرجى المحاولة مرة أخرى.';

      setMessageModal({ open: true, title: 'تعذر الحفظ', description: errorMessage });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        جاري التحميل...
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#F4F7F6] font-sans" dir="rtl">
      <AdminSidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminTopNav onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-12 gap-6">

            {/* PROFILE */}
            <div className="col-span-8 bg-[#e0f2f1] p-8 rounded-3xl shadow-sm border border-white">
              <div className="flex items-center gap-6 mb-8">
                <div className="relative flex-shrink-0">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-white shadow-md bg-[#b8d7d2] flex items-center justify-center">
                    {profileImage && !profileImageFailed ? (
                      <img src={profileImage} alt="profile" className="w-full h-full object-cover" onError={() => setProfileImageFailed(true)} />
                    ) : (
                      <span className="text-3xl font-bold text-[#004d40]">{formData.fullName?.charAt(0) || 'A'}</span>
                    )}
                  </div>
                  <label className="absolute -bottom-2 -left-2 bg-[#26a69a] text-white p-1.5 rounded-full border-2 border-white cursor-pointer">
                    <Camera size={14} />
                    <input type="file" hidden accept=".jpg,.jpeg,.png,.webp" onChange={handleImageUpload} />
                  </label>
                </div>
                <div className="text-right">
                  <h2 className="text-xl font-bold text-[#004d40]">{formData.fullName}</h2>
                  <p className="text-[11px] text-gray-500 mt-1">عضو بالنظام</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <InputField label="الاسم الكامل" name="fullName" value={formData.fullName} onChange={handleChange} />
                <InputField label="البريد الإلكتروني" name="email" value={formData.email} onChange={handleChange} />
                <div className="col-span-2 text-right">
                  <label className="text-xs font-bold text-[#004d40] mb-2 block">السيرة الذاتية</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    className="w-full bg-[#8fb6b1]/40 border-none rounded-xl p-4 text-sm text-[#004d40] min-h-[100px] text-right outline-none"
                  />
                </div>
              </div>
            </div>

            {/* LEFT */}
            <div className="col-span-4 space-y-6">
              <div className="bg-[#004d40] text-white p-6 rounded-3xl shadow-sm">
                <div className="mb-6 text-right"><h3 className="font-bold">التنبيهات</h3></div>
                <div className="space-y-4">
                  <Checkbox label="البريد الإلكتروني" checked={formData.notifications.email} onChange={() => handleNotificationChange('email')} />
                  <Checkbox label="رسائل SMS" checked={formData.notifications.sms} onChange={() => handleNotificationChange('sms')} />
                  <Checkbox label="تنبيهات المنصة" checked={formData.notifications.platform} onChange={() => handleNotificationChange('platform')} />
                </div>
              </div>

              <div className="bg-[#004d40] text-white p-6 rounded-3xl shadow-sm">
                <div className="flex items-center gap-2 mb-6 text-right">
                  <h3 className="font-bold">تفضيلات النظام</h3>
                  <Globe size={20} className="text-[#4db6ac]" />
                </div>
                <div className="space-y-4 text-right">
                  <div className="space-y-1">
                    <label className="text-[10px] opacity-70 block">المنطقة الزمنية</label>
                    <div className="relative">
                      <select name="timezone" value={formData.timezone} onChange={handleChange} className="w-full bg-[#1a5a50] border-none rounded-xl py-2 px-3 text-sm appearance-none cursor-pointer text-white text-right">
                        <option>غزة</option>
                        <option>القدس</option>
                        <option>القاهرة</option>
                      </select>
                      <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60" size={14} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] opacity-70 block">اللغة المختارة</label>
                    <div className="relative">
                      <select name="language" value={formData.language} onChange={handleChange} className="w-full bg-[#1a5a50] border-none rounded-xl py-2 px-3 text-sm appearance-none cursor-pointer text-white text-right">
                        <option>العربية</option>
                        <option>English</option>
                      </select>
                      <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60" size={14} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECURITY */}
            <div className="col-span-12 bg-[#e0f2f1] p-8 rounded-3xl shadow-sm border border-white">
              <div className="flex items-center gap-2 mb-8">
                <ShieldCheck size={20} className="text-yellow-600" />
                <h3 className="font-bold text-[#004d40]">أمان الحساب</h3>
              </div>
              <div className="grid grid-cols-2 gap-8 items-end">
                <InputField label="كلمة المرور الحالية" name="currentPassword" value={formData.currentPassword} onChange={handleChange} type="password" />
                <InputField label="كلمة المرور الجديدة" name="newPassword" value={formData.newPassword} onChange={handleChange} type="password" />
                <div className="col-span-2 flex flex-row-reverse justify-between items-center bg-white/30 p-4 rounded-xl">
                  <Toggle checked={formData.twoFactorEnabled} onChange={() => setFormData((prev) => ({ ...prev, twoFactorEnabled: !prev.twoFactorEnabled }))} />
                  <div className="text-right">
                    <p className="text-xs font-bold text-[#004d40]">المصادقة الثنائية</p>
                    <p className="text-[10px] text-gray-500">أضف طبقة إضافية من الأمان</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* SAVE */}
          <div className="flex justify-center mt-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#26a69a] text-white px-16 py-3 rounded-xl font-bold hover:bg-[#1f8a80] transition-colors shadow-lg disabled:opacity-50"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </button>
          </div>

        </main>

        <footer className="bg-[#005F54] text-white py-2 text-center text-sm">
          بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى مراحل معايير الخصوصية
        </footer>

        <AdminActionModal
          open={messageModal.open}
          title={messageModal.title}
          description={messageModal.description}
          confirmLabel="حسناً"
          onConfirm={() => setMessageModal({ open: false, title: '', description: '' })}
          onClose={() => setMessageModal({ open: false, title: '', description: '' })}
        />
      </div>
    </div>
  );
};

export default AdminSettings;