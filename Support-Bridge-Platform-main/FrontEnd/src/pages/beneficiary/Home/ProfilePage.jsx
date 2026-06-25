import { Camera, CheckCircle2, Pencil } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../lib/api';
import BeneficiaryQRCard from '../../../components/BeneficiaryQRCard';
import { updateSessionUser } from '../../../lib/auth';
import { fileToDataUrl, isAllowedProfileImage, prepareImageUpload, PROFILE_UPLOAD_OPTIONS, uploadErrorMessage } from '../../../lib/uploads';

const InputField = ({
  label,
  name,
  value,
  onChange,
  type = "text"
}) => (
  <div className="flex flex-col gap-1 md:gap-2">

    <label className="text-xs md:text-sm font-bold text-gray-700">
      {label}
    </label>

    <div className="bg-[#ccdcd9] rounded-xl p-3 md:p-4 flex justify-between items-center">

      <Pencil
        size={14}
        className="md:w-4 md:h-4 text-[#065e52] cursor-pointer"
      />

      <input
        type={type}
        name={name}
        value={value || ""}
        onChange={onChange}
        className="bg-transparent outline-none text-gray-600 font-medium text-sm md:text-base text-right w-full"
      />

    </div>
  </div>
);

const ProfilePage = () => {

  const navigate = useNavigate();

  

  const [profileData, setProfileData] = useState({
    id: null,
    full_name: "",
    national_id: "",
    birth_date: "",
    phone: "",
    email: "",
    avatar_url: "",
    address: "",
    status: "",
  });

  

  const [familyMembers, setFamilyMembers] = useState([]);
  const [qrData, setQrData] = useState({
    token: '',
    active: false,
    status: '',
  });
  const [imageUploadError, setImageUploadError] = useState('');

  

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const [response, qrResponse] = await Promise.all([
          api.get('/beneficiary/profile'),
          api.get('/beneficiary/qr-code').catch(() => ({ data: null })),
        ]);

        setProfileData(response.data.profile);
        setFamilyMembers(response.data.family_members);
        if (qrResponse.data) {
          setQrData({
            token: qrResponse.data.token,
            active: qrResponse.data.active,
            status: qrResponse.data.status,
          });
        }

      } catch (error) {
        console.log(error);
      }
    };

    fetchProfile();

  }, []);

  

  const handleChange = (e) => {

    const { name, value } = e.target;

    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  

  const handleSave = async () => {

    try {

      const response = await api.put('/beneficiary/profile', profileData);
      setProfileData(response.data.profile);
      setFamilyMembers(response.data.family_members);

    } catch (error) {

      console.log(error);

    }
  };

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

      setProfileData((prev) => ({
        ...prev,
        avatar_url: response.data.avatar_url,
      }));
      updateSessionUser(response.data.user || { avatar_url: response.data.avatar_url });
    } catch (error) {
      setImageUploadError(uploadErrorMessage(error, 'تعذر رفع الصورة الشخصية'));
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div
      className="min-h-screen bg-[#f3f7f6] font-sans text-right"
      dir="rtl"
    >

      {/* Header */}
      <div className="text-center bg-[#065e52] text-white pt-6 md:pt-8 pb-10 md:pb-14 px-6 lg:px-20">

        <h1 className="text-2xl md:text-4xl font-bold mb-2">
          {profileData.full_name}
        </h1>

        <div className="mx-auto mb-4 relative w-24 h-24 rounded-full overflow-hidden border-4 border-white bg-white/20">
          {profileData.avatar_url ? (
            <img
              src={profileData.avatar_url}
              alt={profileData.full_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl font-bold">
              {profileData.full_name?.charAt(0) || '؟'}
            </div>
          )}
          <label className="absolute bottom-1 left-1 bg-[#24a89a] p-1.5 rounded-full cursor-pointer">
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

        <div className="flex items-center justify-center gap-2 opacity-90 text-sm md:text-base">

          <CheckCircle2
            size={16}
            className="md:w-5 md:h-5"
          />

          <span>{profileData.status}</span>

        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white shadow-sm mb-5 md:mb-8">

        <div className="max-w-4xl mx-auto flex">

          <button
            onClick={() => navigate('/beneficiary/profile')}
            className="flex-1 py-3 md:py-4 text-gray-500 font-bold text-base md:text-lg hover:text-[#005E54] border-b-4 border-[#005E54] cursor-pointer"
          >
            البيانات الشخصية
          </button>

          <button
            onClick={() => navigate('/beneficiary/family-members')}
            className="flex-1 py-3 md:py-4 text-[#005E54] font-bold text-base md:text-lg cursor-pointer"
          >
            أفراد الأسرة
          </button>

        </div>
      </div>

      {/* Main */}
      <main className="max-w-6xl mx-auto p-3 md:p-6 grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8 mt-3 md:mt-4">

        {/* Form */}
        <section className="lg:col-span-2 space-y-4 md:space-y-6">

          
          <div className="bg-[#e4ecea] rounded-2xl p-4 md:p-8">

            <h3 className="text-base md:text-xl font-bold text-[#065e52] mb-5 md:mb-8">
              البيانات الشخصية
            </h3>

            <div className="space-y-3 md:space-y-6">

              <InputField
                label="الاسم الكامل"
                name="full_name"
                value={profileData.full_name}
                onChange={handleChange}
                type="text"
              />

              <InputField
                label="رقم الهوية"
                name="national_id"
                value={profileData.national_id}
                onChange={handleChange}
                type="number"
              />

              <InputField
                label="تاريخ الميلاد"
                name="birth_date"
                value={profileData.birth_date}
                onChange={handleChange}
                type="date"
              />

              <InputField
                label="رقم الجوال"
                name="phone"
                value={profileData.phone}
                onChange={handleChange}
                type="number"
              />

              <InputField
                label="البريد الإلكتروني"
                name="email"
                value={profileData.email}
                onChange={handleChange}
                type="email"
              />

            </div>
          </div>

          
          <div className="bg-[#e4ecea] rounded-2xl p-4 md:p-8">

            <h3 className="text-base md:text-xl font-bold text-[#065e52] mb-4 md:mb-6">
              العنوان والتواصل
            </h3>

            <div className="flex items-start gap-3 md:gap-4 mb-4 md:mb-6">

              <Pencil
                size={16}
                className="text-[#065e52] mt-1 cursor-pointer flex-shrink-0"
              />

              <textarea
                name="address"
                value={profileData.address}
                onChange={handleChange}
                className="bg-transparent outline-none resize-none w-full text-gray-700 leading-relaxed text-sm md:text-base"
                rows={3}
              />

            </div>

            
            <div className="rounded-xl overflow-hidden border border-gray-300 h-36 md:h-48">

              <iframe
                title="map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3456.789!2d34.4667!3d31.5!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzHCsDMwJzAwLjAiTiAzNMKwMjgnMDAuMCJF!5e0!3m2!1sen!2s!4v1234567890"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
              />

            </div>

          </div>
        </section>

        {/* Sidebar */}
        <aside className="lg:col-span-1">

          <div className="bg-[#065e52] text-white rounded-2xl p-4 md:p-8 h-fit">

            <h3 className="text-base md:text-xl font-bold mb-4 md:mb-6">
              بيانات الأسرة
            </h3>

            <div className="mb-3 md:mb-4">

              <p className="text-teal-200 text-xs md:text-sm mb-1">
                عدد التابعين
              </p>

              <p className="text-3xl md:text-4xl font-bold">
                {familyMembers.length}
              </p>

            </div>

            <hr className="border-teal-700 my-4 md:my-6" />

            <div className="space-y-3 md:space-y-4">

              {familyMembers.map((member) => (

                <div
                  key={member.id}
                  className="flex justify-between items-center"
                >

                  <span className="text-xs md:text-sm">
                    {member.full_name}
                  </span>

                  <span className="text-xs md:text-sm text-teal-100">
                    {member.relation}
                  </span>

                </div>

              ))}

            </div>

          </div>

          <div className="bg-[#e4ecea] rounded-2xl p-4 md:p-6 mt-4 md:mt-6">
            <h3 className="text-base md:text-xl font-bold text-[#065e52] mb-4">
              رمز QR الخاص بك
            </h3>

            <BeneficiaryQRCard
              token={qrData.token}
              active={qrData.active}
              status={qrData.status}
              beneficiaryName={profileData.full_name}
              size={132}
            />
          </div>
        </aside>

      </main>

      {/* Action Buttons */}
      <div className="max-w-6xl mx-auto px-3 md:px-6 flex flex-col sm:flex-row justify-center gap-3 md:gap-4 mt-5 md:mt-8 pb-12 md:pb-20">

        <button
          onClick={handleSave}
          className="bg-[#24a89a] text-white px-8 md:px-12 py-2.5 md:py-3 rounded-xl font-bold text-sm md:text-base shadow-lg hover:bg-[#1e8c80] transition cursor-pointer"
        >
          حفظ التغييرات
        </button>

        <button
          onClick={() => navigate('/beneficiary/home')}
          className="bg-white text-[#24a89a] border-2 border-[#24a89a] px-8 md:px-12 py-2.5 md:py-3 rounded-xl font-bold text-sm md:text-base hover:bg-teal-50 transition cursor-pointer"
        >
          إلغاء
        </button>

      </div>

    </div>
  );
};

export default ProfilePage;
