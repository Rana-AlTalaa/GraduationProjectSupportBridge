import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../../lib/api';
import { setSession } from '../../../lib/auth';
import { fileToDataUrl, isAllowedProfileImage, prepareImageUpload, PROFILE_UPLOAD_OPTIONS } from '../../../lib/uploads';
import { districtsForCity, gazaCityOptions } from '../../../data/gazaLocations';

const InputField = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = '',
  inputMode,
  maxLength,
  min,
  max,
}) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-semibold text-right text-gray-800">
      {label}
    </label>

    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      inputMode={inputMode}
      maxLength={maxLength}
      min={min}
      max={max}
      className={`w-full px-3 py-2 border rounded-lg text-sm text-right font-['Tajawal'] outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] transition bg-white ${
        error ? 'border-red-500' : 'border-gray-300 focus:border-[#0875d1]'
      }`}
    />
    {error && <p className="text-xs text-red-600 text-right">{error}</p>}
  </div>
);

const DropdownField = ({
  label,
  name,
  value,
  onChange,
  options = [],
  error = '',
  disabled = false,
}) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-semibold text-right text-gray-800">
      {label}
    </label>

    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full px-3 py-2 border rounded-lg text-sm text-right font-['Tajawal'] outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] transition appearance-none bg-white disabled:bg-gray-100 disabled:text-gray-400 ${
          error ? 'border-red-500' : 'border-gray-300 focus:border-[#0875d1]'
        }`}
      >
        <option value="">
          {disabled ? 'اختر المدينة الحالية أولاً' : 'اختر'}
        </option>

        {options.map((opt) => (
          <option key={opt.id} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <ChevronDown
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
      />
    </div>
    {error && <p className="text-xs text-red-600 text-right">{error}</p>}
  </div>
);

const DatePickerField = ({
  label,
  name,
  value,
  onChange,
  error = '',
  max,
}) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-semibold text-right text-gray-800">
      {label}
    </label>

    <input
      name={name}
      type="date"
      value={value}
      onChange={onChange}
      max={max}
      className={`w-full px-3 py-2 border rounded-lg text-sm text-right font-['Tajawal'] outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] transition bg-white ${
        error ? 'border-red-500' : 'border-gray-300 focus:border-[#0875d1]'
      }`}
    />
    {error && <p className="text-xs text-red-600 text-right">{error}</p>}
  </div>
);

const CreateAccount = () => {

  const navigate = useNavigate();

  const [rememberMe, setRememberMe] = useState(false);

  const [image, setImage] = useState(null);

  const [formData, setFormData] = useState({
    national_id: '',
    email: '',
    password: '',
    password_confirmation: '',
    first_name: '',
    second_name: '',
    third_name: '',
    family_name: '',
    birth_date: '',
    phone: '',
    family_size: '',
    alternative_phone: '',
    marital_status: '',
    original_city: '',
    current_city: '',
    district: '',
    current_housing_type: '',
    damage_size: '',
    current_address: '',
    gender: '',
    has_chronic_disease: '',
    disease_type: '',
    has_disability: '',
    disability_type: '',
    profile_image: null,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [todayDate] = useState(() => new Date().toISOString().slice(0, 10));

  const currentDistricts = districtsForCity(formData.current_city);

  // Dynamic dropdowns from backend
  const dropdowns = {
    marital_statuses: [
      { id: 1, value: 'single', label: 'أعزب' },
      { id: 2, value: 'married', label: 'متزوج' },
      { id: 3, value: 'widowed', label: 'أرمل' },
      { id: 4, value: 'divorced', label: 'مطلق' },
    ],

    cities: gazaCityOptions,

    housing_types: [
      { id: 1, value: 'parents_house', label: 'بيت أهالي' },
      { id: 2, value: 'camp', label: 'مخيم' },
      { id: 3, value: 'shelter', label: 'مركز إيواء' },
      { id: 4, value: 'owned_house', label: 'بيت ملك' },
      { id: 5, value: 'rent_house', label: 'بيت إيجار' },
    ],

    damage_sizes: [
      { id: 1, value: 'full_damage', label: 'هدم كلي' },
      { id: 2, value: 'partial_damage', label: 'هدم جزئي' },
      { id: 3, value: 'no_damage', label: 'لا يوجد ضرر' },
    ],

    genders: [
      { id: 1, value: 'male', label: 'ذكر' },
      { id: 2, value: 'female', label: 'أنثى' },
    ],

    yes_no: [
      { id: 1, value: 'yes', label: 'نعم' },
      { id: 2, value: 'no', label: 'لا' },
    ],

    diseases: [
      { id: 1, value: 'diabetes', label: 'سكري' },
      { id: 2, value: 'pressure', label: 'ضغط' },
      { id: 3, value: 'heart', label: 'قلب' },
      { id: 4, value: 'cancer', label: 'سرطان' },
      { id: 5, value: 'kidney_failure', label: 'فشل كلوي' },
    ],

    disabilities: [
      { id: 1, value: 'physical', label: 'حركية' },
      { id: 2, value: 'sensory', label: 'حسية' },
      { id: 3, value: 'mental', label: 'ذهنية' },
      { id: 4, value: 'psychological', label: 'نفسية' },
    ],
  };

  const handleChange = (e) => {

    const { name, value } = e.target;
    let nextValue = value;

    if (['national_id', 'phone', 'alternative_phone', 'family_size'].includes(name)) {
      nextValue = value.replace(/\D/g, '');
    }

    setFormData((prev) => ({
      ...prev,
      [name]: nextValue,
      ...(name === 'current_city' ? { district: '' } : {}),
      ...(name === 'has_chronic_disease' && nextValue === 'no' ? { disease_type: '' } : {}),
      ...(name === 'has_disability' && nextValue === 'no' ? { disability_type: '' } : {}),
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: '',
      ...(name === 'has_chronic_disease' ? { disease_type: '' } : {}),
      ...(name === 'has_disability' ? { disability_type: '' } : {}),
    }));
    setSubmitError('');
  };

  const handleImageUpload = (e) => {

    const file = e.target.files[0];

    if (file) {

      setImage(URL.createObjectURL(file));

      setFormData((prev) => ({
        ...prev,
        profile_image: file,
      }));
      setErrors((prev) => ({
        ...prev,
        profile_image: '',
      }));
    }
  };

  const optionValues = (key) => {
    if (key === 'districts') {
      return currentDistricts.map((item) => item.value);
    }

    return dropdowns[key].map((item) => item.value);
  };

  const validateForm = () => {
    const nextErrors = {};
    const namePattern = /^[\p{L}\s'-]{2,50}$/u;
    const phonePattern = /^05\d{8}$|^\d{8,15}$/;
    const birthDate = formData.birth_date ? new Date(formData.birth_date) : null;
    const today = new Date();

    if (!/^\d{9}$/.test(formData.national_id)) {
      nextErrors.national_id = 'رقم الهوية يجب أن يتكون من ٩ أرقام';
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      nextErrors.email = 'أدخل بريدًا إلكترونيًا صحيحًا';
    }

    if (formData.password.length < 8) {
      nextErrors.password = 'كلمة المرور يجب أن تكون ٨ أحرف على الأقل';
    }

    if (formData.password_confirmation !== formData.password) {
      nextErrors.password_confirmation = 'كلمة المرور غير متطابقة';
    }

    [
      ['first_name', 'الاسم الأول'],
      ['second_name', 'الاسم الثاني'],
      ['third_name', 'الاسم الثالث'],
      ['family_name', 'العائلة'],
    ].forEach(([field, label]) => {
      if (!namePattern.test(formData[field].trim())) {
        nextErrors[field] = `${label} يجب أن يحتوي على أحرف فقط`;
      }
    });

    if (!formData.birth_date) {
      nextErrors.birth_date = 'تاريخ الميلاد مطلوب';
    } else if (Number.isNaN(birthDate?.getTime()) || birthDate > today) {
      nextErrors.birth_date = 'تاريخ الميلاد غير صحيح';
    }

    if (!phonePattern.test(formData.phone)) {
      nextErrors.phone = 'رقم الجوال غير صحيح';
    }

    if (
      formData.alternative_phone &&
      (!phonePattern.test(formData.alternative_phone) || formData.alternative_phone === formData.phone)
    ) {
      nextErrors.alternative_phone = 'رقم الجوال البديل غير صحيح';
    }

    const familySize = Number(formData.family_size);
    if (!Number.isInteger(familySize) || familySize < 1 || familySize > 30) {
      nextErrors.family_size = 'عدد أفراد الأسرة يجب أن يكون رقمًا بين ١ و٣٠';
    }

    [
      ['marital_status', 'marital_statuses', 'اختر الحالة الاجتماعية'],
      ['original_city', 'cities', 'اختر المدينة الأصلية'],
      ['current_city', 'cities', 'اختر المدينة الحالية'],
      ['district', 'districts', 'اختر الحي'],
      ['current_housing_type', 'housing_types', 'اختر نوع السكن الحالي'],
      ['damage_size', 'damage_sizes', 'اختر حجم الضرر'],
      ['gender', 'genders', 'اختر الجنس'],
      ['has_chronic_disease', 'yes_no', 'اختر نعم أو لا'],
      ['has_disability', 'yes_no', 'اختر نعم أو لا'],
    ].forEach(([field, optionsKey, message]) => {
      if (!optionValues(optionsKey).includes(formData[field])) {
        nextErrors[field] = message;
      }
    });

    if (!formData.current_address.trim() || formData.current_address.trim().length < 5) {
      nextErrors.current_address = 'العنوان الحالي مطلوب';
    }

    if (formData.has_chronic_disease === 'yes' && !optionValues('diseases').includes(formData.disease_type)) {
      nextErrors.disease_type = 'اختر نوع المرض';
    }

    if (formData.has_disability === 'yes' && !optionValues('disabilities').includes(formData.disability_type)) {
      nextErrors.disability_type = 'اختر نوع الإعاقة';
    }

    if (formData.profile_image && !isAllowedProfileImage(formData.profile_image)) {
      nextErrors.profile_image = 'الصورة يجب أن تكون بصيغة JPG أو PNG أو WEBP';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // API Submit
  const handleSubmit = async () => {

    try {
      setSubmitError('');

      if (!validateForm()) {
        setSubmitError('يرجى تصحيح الحقول المحددة قبل المتابعة');
        return;
      }

      setSubmitting(true);

      const fullName = [
        formData.first_name,
        formData.second_name,
        formData.third_name,
        formData.family_name,
      ].filter(Boolean).join(' ');

      const response = await api.post('/auth/register/beneficiary', {
        full_name: fullName,
        email: formData.email,
        password: formData.password,
        national_id: formData.national_id,
        phone: formData.phone,
        date_of_birth: formData.birth_date,
        gender: formData.gender,
        family_size: Number(formData.family_size || 1),
        address: formData.current_address,
        geographic_location: formData.current_city || formData.district,
        humanitarian_condition: formData.damage_size || 'unspecified',
        household_information: {
          marital_status: formData.marital_status,
          original_city: formData.original_city,
          current_housing_type: formData.current_housing_type,
          has_chronic_disease: formData.has_chronic_disease,
          disease_type: formData.disease_type,
          has_disability: formData.has_disability,
          disability_type: formData.disability_type,
          remember_me: rememberMe,
        },
      });

      setSession({
        token: response.data.token,
        user: response.data.user,
      });

      if (formData.profile_image) {
        const uploadFile = await prepareImageUpload(formData.profile_image, PROFILE_UPLOAD_OPTIONS);
        const imageData = await fileToDataUrl(uploadFile);

        const imageResponse = await api.post('/upload/profile-image', {
          image_data: imageData,
          image_name: uploadFile.name,
        });

        setSession({
          token: response.data.token,
          user: {
            ...response.data.user,
            avatar_url: imageResponse.data.avatar_url,
          },
        });
      }

      navigate('/beneficiary/upload-documents');

    } catch (error) {

      console.log(error);
      if (error.response?.status === 422 && error.response.data?.errors) {
        setErrors(error.response.data.errors);
        setSubmitError('يرجى تصحيح الحقول المحددة قبل المتابعة');
      } else {
        setSubmitError(error.response?.data?.message || 'حدث خطأ أثناء إنشاء الحساب');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="bg-[#f2f6fa] min-h-screen flex flex-col"
      dir="rtl"
      style={{ fontFamily: "'Tajawal', sans-serif" }}
    >

      {/* NAV */}
      <nav className="bg-white flex items-center justify-between px-7 py-3 border-b border-gray-200"></nav>

      {/* HEADER */}
      <header className="bg-[#061f3d] text-white text-center py-10 px-4">

        <h1 className="text-3xl font-extrabold mb-2">
          إنشاء حساب جديد
        </h1>

        <p className="text-sm opacity-85">
          يرجى رفع المعلومات المطلوبة بكل مصداقية
        </p>

      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 w-full">

        <section className="bg-white rounded-2xl shadow-md overflow-hidden">

          {/* Card Header */}
          <div className="bg-[#76aee2] px-6 py-3 flex items-center justify-between">

            <h2 className="text-white font-bold text-sm">
              إدخال بياناتك
            </h2>

            <label className="flex items-center gap-2 text-white text-sm cursor-pointer">

              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 accent-white"
              />

              تذكرني

            </label>

          </div>

          <div className="p-6 space-y-4">

            {/* Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <InputField
                label="رقم الهوية"
                name="national_id"
                type="text"
                inputMode="numeric"
                maxLength={9}
                value={formData.national_id}
                onChange={handleChange}
                error={errors.national_id}
              />

              <InputField
                label="الإيميل"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
              />

            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

              <InputField
                label="الاسم الاول"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                error={errors.first_name}
              />

              <InputField
                label="الاسم الثاني"
                name="second_name"
                value={formData.second_name}
                onChange={handleChange}
                error={errors.second_name}
              />

              <InputField
                label="الاسم الثالث"
                name="third_name"
                value={formData.third_name}
                onChange={handleChange}
                error={errors.third_name}
              />

              <InputField
                label="العائلة"
                name="family_name"
                value={formData.family_name}
                onChange={handleChange}
                error={errors.family_name}
              />

            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

              <DatePickerField
                label="تاريخ الميلاد"
                name="birth_date"
                value={formData.birth_date}
                onChange={handleChange}
                max={todayDate}
                error={errors.birth_date}
              />

              <InputField
                label="رقم الجوال"
                name="phone"
                type="tel"
                inputMode="numeric"
                maxLength={15}
                value={formData.phone}
                onChange={handleChange}
                error={errors.phone}
              />

              <InputField
                label="رقم جوال بديل"
                name="alternative_phone"
                type="tel"
                inputMode="numeric"
                maxLength={15}
                value={formData.alternative_phone}
                onChange={handleChange}
                error={errors.alternative_phone}
              />

              <InputField
                label="عدد أفراد الأسرة"
                name="family_size"
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={formData.family_size}
                onChange={handleChange}
                error={errors.family_size}
              />

              <DropdownField
                label="الحالة الاجتماعية"
                name="marital_status"
                value={formData.marital_status}
                onChange={handleChange}
                options={dropdowns.marital_statuses}
                error={errors.marital_status}
              />

            </div>

            {/* Row 4 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

              <DropdownField
                label="المدينة الأصلية"
                name="original_city"
                value={formData.original_city}
                onChange={handleChange}
                options={dropdowns.cities}
                error={errors.original_city}
              />

              <DropdownField
                label="المدينة الحالية"
                name="current_city"
                value={formData.current_city}
                onChange={handleChange}
                options={dropdowns.cities}
                error={errors.current_city}
              />

              <DropdownField
                label="الحي"
                name="district"
                value={formData.district}
                onChange={handleChange}
                options={currentDistricts}
                disabled={!formData.current_city}
                error={errors.district}
              />

              <DropdownField
                label="نوع السكن الحالي"
                name="current_housing_type"
                value={formData.current_housing_type}
                onChange={handleChange}
                options={dropdowns.housing_types}
                error={errors.current_housing_type}
              />

            </div>

            {/* Row 5 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              <DropdownField
                label="حجم الضرر"
                name="damage_size"
                value={formData.damage_size}
                onChange={handleChange}
                options={dropdowns.damage_sizes}
                error={errors.damage_size}
              />

              <InputField
                label="العنوان الحالي بالتفصيل"
                name="current_address"
                value={formData.current_address}
                onChange={handleChange}
                error={errors.current_address}
              />

              <DropdownField
                label="الجنس"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                options={dropdowns.genders}
                error={errors.gender}
              />

            </div>

            {/* Row 6 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

              <InputField
                label="كلمة المرور"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
              />

              <InputField
                label="تأكيد كلمة المرور"
                name="password_confirmation"
                type="password"
                value={formData.password_confirmation}
                onChange={handleChange}
                error={errors.password_confirmation}
              />

              <DropdownField
                label="هل تعاني من مرض مزمن؟"
                name="has_chronic_disease"
                value={formData.has_chronic_disease}
                onChange={handleChange}
                options={dropdowns.yes_no}
                error={errors.has_chronic_disease}
              />

              <DropdownField
                label="نوع المرض"
                name="disease_type"
                value={formData.disease_type}
                onChange={handleChange}
                options={dropdowns.diseases}
                disabled={formData.has_chronic_disease !== 'yes'}
                error={errors.disease_type}
              />

              <DropdownField
                label="هل تعاني من إعاقة ؟"
                name="has_disability"
                value={formData.has_disability}
                onChange={handleChange}
                options={dropdowns.yes_no}
                error={errors.has_disability}
              />

              <DropdownField
                label="نوع الإعاقة"
                name="disability_type"
                value={formData.disability_type}
                onChange={handleChange}
                options={dropdowns.disabilities}
                disabled={formData.has_disability !== 'yes'}
                error={errors.disability_type}
              />

            </div>

            {/* Upload */}
            <div className="flex items-end gap-6 flex-wrap pt-2">

              <div className="flex flex-col gap-1">

                <span className="text-sm font-semibold text-gray-800 text-right">
                  إضافة صورة شخصية
                </span>

                {!image ? (

                  <label className="flex items-center gap-2 border border-gray-300 rounded-lg px-4 py-2 cursor-pointer hover:border-[#0875d1] transition text-sm text-gray-600 font-semibold">

                    <span className="text-[#0875d1]">
                      📤
                    </span>

                    بصيغة JPG أو PNG أو WEBP

                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={handleImageUpload}
                    />

                  </label>

                ) : (

                  <div className="relative w-24 h-24">

                    <img
                      src={image}
                      alt="uploaded"
                      className="w-full h-full object-cover rounded-lg border border-gray-300"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setImage(null);
                        setFormData((prev) => ({
                          ...prev,
                          profile_image: null,
                        }));
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs cursor-pointer"
                    >
                      ×
                    </button>

                  </div>

                )}

              </div>

            </div>

            {errors.profile_image && (
              <p className="text-xs text-red-600 text-right">
                {errors.profile_image}
              </p>
            )}

          </div>
        </section>

        {submitError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 text-right">
            {submitError}
          </div>
        )}

        {/* Buttons */}
        <div className="flex justify-center items-center gap-4 mt-6 flex-wrap">

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-[#0875d1] hover:bg-[#1769aa] text-white text-sm font-bold py-3 px-8 rounded-xl transition cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'جاري إنشاء الحساب...' : 'رفع مستندات الفرد'}
          </button>

          <button
            onClick={() => navigate('/login')}
            className="border-2 border-[#0875d1] text-[#0875d1] hover:bg-[#eaf4fd] text-sm font-bold py-3 px-8 rounded-xl transition cursor-pointer"
          >
            السابق
          </button>

        </div>

      </main>
    </div>
  );
};

export default CreateAccount;
