import { Camera, CheckCircle, Pencil } from 'lucide-react';
import { Outlet , useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { updateSessionUser } from '../../lib/auth';
import { fileToDataUrl, isAllowedProfileImage, prepareImageUpload, PROFILE_UPLOAD_OPTIONS, uploadErrorMessage } from '../../lib/uploads';

const InputField = ({ label, value }) => (
  <div className="flex flex-col gap-2">

    <label className="text-[#143a5c] font-bold text-sm text-right">
      {label}
    </label>

    <div className="relative">

      <div className="absolute left-3 top-1/2 -translate-y-1/2">

        <Pencil className="w-4 h-4 text-[#52677d] cursor-pointer hover:text-[#0875d1] transition-colors" />

      </div>

      <input
        type="text"
        readOnly
        value={value}
        className="w-full bg-[#bfd0e0] text-[#52677d] font-semibold py-3 px-4 rounded-xl border border-transparent focus:outline-none text-sm text-right"
      />

    </div>

  </div>
);

const DelegateProfile = () => {

  const navigate = useNavigate();

  
  const [profile, setProfile] = useState({
    fullName: "",
    nationalId: "",
    birthDate: "",
    phone: "",
    email: "",
    avatarUrl: "",
    institution: { name: "" },
  });
  const [imageUploadError, setImageUploadError] = useState('');

  /* API */
  useEffect(() => {

    api.get('/representative/profile')
      .then((response) => setProfile(response.data))
      .catch((error) => console.error(error));

  }, []);

  const handleProfileImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setImageUploadError('');

      if (!isAllowedProfileImage(file)) {
        setImageUploadError('يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP');
        return;
      }

      const uploadFile = await prepareImageUpload(file, PROFILE_UPLOAD_OPTIONS);
      const imageData = await fileToDataUrl(uploadFile);

      const response = await api.post('/upload/profile-image', {
        image_data: imageData,
        image_name: uploadFile.name,
      });

      setProfile((current) => ({
        ...current,
        avatarUrl: response.data.avatar_url,
      }));
      updateSessionUser(response.data.user || { avatar_url: response.data.avatar_url });
    } catch (error) {
      setImageUploadError(uploadErrorMessage(error, 'تعذر رفع الصورة الشخصية'));
    } finally {
      event.target.value = '';
    }
  };

  return (

    <div className="bg-gray-50 font-sans flex flex-col" dir="rtl">

      {/* Title Bar */}
      <div className="bg-[#0b4f86] text-white pt-6 pb-14 px-4 text-center">

        <h1 className="text-4xl font-bold mb-3">
          {profile.fullName}
        </h1>

        <div className="mx-auto mb-4 relative w-24 h-24 rounded-full overflow-hidden border-4 border-white bg-white/20">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl font-bold">
              {profile.fullName?.charAt(0) || '؟'}
            </div>
          )}
          <label className="absolute bottom-1 left-1 bg-[#0875d1] p-1.5 rounded-full cursor-pointer">
            <Camera size={14} />
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              className="hidden"
              onChange={handleProfileImageUpload}
            />
          </label>
        </div>

        {imageUploadError && (
          <p className="mx-auto mb-3 max-w-md rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
            {imageUploadError}
          </p>
        )}

        <div className="flex items-center justify-center gap-2 text-sm opacity-90 font-medium">

          <CheckCircle className="w-4 h-4 fill-white text-[#0b4f86]" />

          <span>
            تابع لـ {profile.institution.name}
          </span>

        </div>

      </div>

      {/* Tabs */}
      <nav className="bg-white shadow-sm border-b border-gray-200">

        <div className="max-w-4xl mx-auto flex justify-center gap-16">

          <button
            onClick={() => navigate("/delegate/profile")}
            className="py-4 text-[#0b4f86] font-bold border-b-4 border-[#0875d1] relative -bottom-[2px] cursor-pointer"
          >
            البيانات الشخصية
          </button>

          <button
            onClick={() => navigate("/delegate/followed-institution")}
            className="py-4 text-gray-700 font-bold hover:text-[#0b4f86] transition-colors cursor-pointer"
          >
            المؤسسة المتبعة
          </button>

        </div>

      </nav>

      {/* Main */}
      <main className="flex-grow flex flex-col items-center py-12 px-4">

        <div className="bg-[#dbe6f0] w-full max-w-lg rounded-3xl p-8 md:p-12 shadow-sm">

          <h2 className="text-xl font-bold text-[#143a5c] mb-8 text-right">
            البيانات الشخصية
          </h2>

          <div className="space-y-6">

            <InputField
              label="الاسم الكامل"
              value={profile.fullName}
            />

            <InputField
              label="رقم الهوية"
              value={profile.nationalId}
            />

            <InputField
              label="تاريخ الميلاد"
              value={profile.birthDate}
            />

            <InputField
              label="رقم الجوال"
              value={profile.phone}
            />

            <InputField
              label="البريد الإلكتروني"
              value={profile.email}
            />

          </div>

        </div>

        {/* Buttons */}
        <div className="flex gap-4 mt-10 w-full max-w-lg">

          <button className="flex-1 bg-[#0875d1] hover:bg-[#259181] text-white py-3 rounded-xl font-bold shadow-md transition-all">

            حفظ التغييرات

          </button>

          <button className="flex-1 border-2 border-[#0875d1] text-[#0875d1] hover:bg-[#0875d1]/10 py-3 rounded-xl font-bold transition-all">

            إلغاء

          </button>

        </div>

      </main>

      <Outlet />

    </div>
  );
};

export default DelegateProfile;
