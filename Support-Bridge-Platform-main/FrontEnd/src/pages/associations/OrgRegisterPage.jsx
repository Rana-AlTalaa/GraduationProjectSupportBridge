import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  FileText,
  ShieldCheck,
  Image,
  Loader2,
} from "lucide-react";

import Navbar from "../../components/Navbar";

import { useNavigate } from "react-router-dom";

import { createElement, useState } from "react";

import api from "../../lib/api";
import { gazaCityOptions } from "../../data/gazaLocations";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// =======================================
// Section Header
// =======================================
const SectionHeader = ({
  title,
  colorClass,
}) => (
  <div className="flex items-center justify-start gap-3 mb-6">
    <div
      className={`w-1.5 h-8 rounded-full ${colorClass}`}
    ></div>

    <h2 className="text-xl font-bold text-[#0b4f86]">
      {title}
    </h2>
  </div>
);

// =======================================
// Input Field
// =======================================
const InputField = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  icon: Icon,
  options,
}) => (
  <div className="flex flex-col gap-2 w-full">

    <label className="text-sm font-semibold text-gray-700 text-right">
      {label}
    </label>

    <div className="relative">

      {options ? (
        <select
          name={name}
          value={value}
          onChange={onChange}
          className={`h-12 w-full rounded-xl border bg-white px-4 text-right transition-all focus:outline-none focus:ring-2 ${
            error
              ? "border-red-500 focus:ring-red-300"
              : "border-gray-400 focus:ring-[var(--color-focus-ring)]"
          }`}
        >
          <option value="">اختر المدينة أو المحافظة</option>
          {options.map((option) => (
            <option key={option.value} value={option.label}>{option.label}</option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`h-12 w-full rounded-xl border bg-white px-4 text-right transition-all focus:outline-none focus:ring-2 ${
            error
              ? "border-red-500 focus:ring-red-300"
              : "border-gray-400 focus:ring-[var(--color-focus-ring)]"
          }`}
        />
      )}

      {Icon && (
        <div
          className="
            absolute
            left-4
            top-1/2
            -translate-y-1/2
            text-gray-500
            pointer-events-none
          "
        >
          {createElement(Icon, { size: 20 })}
        </div>
      )}
    </div>

    {error && (
      <p className="text-red-500 text-sm">
        {error}
      </p>
    )}
  </div>
);

// =======================================
// Upload Box
// =======================================
const UploadBox = ({
  title,
  file,
  onChange,
  onRemove,
  error,
  icon: Icon,
}) => {

  return (
    <label
      className="
        bg-gradient-to-br from-[#159a63] to-[#0875d1]
        rounded-2xl
        p-6
        flex
        flex-col
        items-center
        justify-center
        gap-3
        cursor-pointer
        hover:brightness-105
        transition-all
        w-full
        md:w-52
      "
    >

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={onChange}
      />

      <div className="bg-white/30 p-3 rounded-xl">
        {createElement(Icon, { className: "text-white", size: 28 })}
      </div>

      <span className="text-sm font-bold text-white">
        {title}
      </span>

      {file ? (
        <div className="flex flex-col items-center gap-2 w-full">

          <span
            className="
              text-white
              text-xs
              text-center
              bg-white/20
              px-2
              py-1
              rounded-lg
              w-full
              truncate
            "
          >
            ✅ {file.name}
          </span>

          <button
            onClick={onRemove}
            type="button"
            className="
              text-red-300
              text-xs
              hover:text-red-100
              transition-all
            "
          >
            ✕ إزالة الملف
          </button>
        </div>
      ) : (
        <span
          className="
            bg-gradient-to-br from-[#159a63] to-[#0875d1]
            border
            border-white/40
            text-white
            px-4
            py-2
            rounded-lg
            text-sm
            font-bold
          "
        >
          اختر الملف
        </span>
      )}

      {error && (
        <p className="text-red-200 text-xs text-center">
          {error}
        </p>
      )}
    </label>
  );
};

// =======================================
// Main Component
// =======================================
const OrgRegisterPage = () => {

  const navigate = useNavigate();

  // =======================================
  // States
  // =======================================
  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState("");

  const [error, setError] =
    useState("");

  const [errors, setErrors] =
    useState({});

  // =======================================
  // Form Data
  // =======================================
  const [formData, setFormData] =
    useState({
      organization_name: "",
      city: "",
      commercial_register: "",
      established_at: "",
      email: "",
      phone: "",
      password: "",
      password_confirmation: "",
    });

  // =======================================
  // Files
  // =======================================
  const [files, setFiles] =
    useState({
      commercial_register_image: null,
      logo_image: null,
      work_license_image: null,
    });

  // =======================================
  // Handle Inputs
  // =======================================
  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setErrors({
      ...errors,
      [name]: "",
    });
  };

  // =======================================
  // Handle Files
  // =======================================
  const handleFileChange = (
    e,
    field
  ) => {

    const file = e.target.files[0];

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors({
        ...errors,
        [field]: "يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP",
      });
      e.target.value = "";
      return;
    }

    setFiles({
      ...files,
      [field]: file,
    });

    setErrors({
      ...errors,
      [field]: "",
    });
  };

  // =======================================
  // Remove File
  // =======================================
  const removeFile = (field) => {

    setFiles({
      ...files,
      [field]: null,
    });
  };

  // =======================================
  // Validation
  // =======================================
  const validateForm = () => {

    let newErrors = {};

    if (!formData.organization_name.trim()) {
      newErrors.organization_name =
        "اسم المؤسسة مطلوب";
    }

    if (!formData.city.trim()) {
      newErrors.city =
        "المدينة مطلوبة";
    }

    if (
      !formData.commercial_register.trim()
    ) {
      newErrors.commercial_register =
        "رقم السجل التجاري مطلوب";
    }

    if (!formData.established_at) {
      newErrors.established_at =
        "تاريخ الإنشاء مطلوب";
    }

    if (!formData.email.trim()) {
      newErrors.email =
        "الإيميل مطلوب";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email
      )
    ) {
      newErrors.email =
        "الإيميل غير صالح";
    }

    if (!formData.phone.trim()) {
      newErrors.phone =
        "رقم الجوال مطلوب";
    }

    if (!formData.password.trim()) {
      newErrors.password =
        "كلمة المرور مطلوبة";
    }

    if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation =
        "كلمة المرور غير متطابقة";
    }

    if (
      !files.commercial_register_image
    ) {
      newErrors.commercial_register_image =
        "ارفع صورة السجل التجاري";
    }

    if (!files.logo_image) {
      newErrors.logo_image =
        "ارفع شعار المؤسسة";
    }

    if (!files.work_license_image) {
      newErrors.work_license_image =
        "ارفع رخصة العمل";
    }

    setErrors(newErrors);

    return (
      Object.keys(newErrors).length === 0
    );
  };

  // =======================================
  // Submit
  // =======================================
  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!validateForm()) return;

    try {

      setLoading(true);

      setError("");

      setSuccess("");

      const payload = new FormData();
      payload.append("name", formData.organization_name);
      payload.append("license_number", formData.commercial_register);
      payload.append("email", formData.email);
      payload.append("password", formData.password);
      payload.append("phone", formData.phone);
      payload.append("city", formData.city);
      payload.append("address", `Established at: ${formData.established_at}`);
      payload.append("commercial_register_image", files.commercial_register_image);
      payload.append("logo_image", files.logo_image);
      payload.append("work_license_image", files.work_license_image);

      const response =
        await api.post(
          "/auth/register/institution",
          payload,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

      console.log(response.data);

      setSuccess(
        "تم إنشاء الحساب بنجاح"
      );

      // =======================================
      // Navigate
      // =======================================
      setTimeout(() => {

        navigate('/login', {
          state: {
            email: formData.email,
            message: 'تم إرسال طلب المؤسسة. يجب اعتمادها من مدير المنصة قبل تسجيل الدخول.',
          },
        });

      }, 1500);

    } catch (err) {

      console.log(err);

      if (
        err.response?.status === 422
      ) {

        setErrors(
          err.response.data.errors
        );

      } else {

        setError(
          "حدث خطأ أثناء إنشاء الحساب"
        );
      }

    } finally {

      setLoading(false);

    }
  };

  return (
    <div
      className="
        min-h-screen
        font-sans
        bg-gray-50
        flex
        flex-col
      "
      dir="rtl"
    >

      <Navbar />

      {/* Hero */}
      <div
        className="
          bg-[#0b4f86]
          text-white
          w-full
          py-16
          text-center
        "
      >
        <h1 className="text-4xl font-bold mb-4">
          إنشاء حساب جديد
        </h1>

        <p className="opacity-90 text-sm">
          يرجى رفع المعلومات المطلوبة بكل
          مصداقية
        </p>
      </div>

      {/* Main */}
      <main
        className="
          flex-grow
          flex
          justify-center
          px-4
          pb-20
          mt-8
        "
      >

        <form
          onSubmit={handleSubmit}
          className="
            bg-[#d1dbd9]
            w-full
            max-w-4xl
            rounded-3xl
            p-8
            md:p-12
            shadow-xl
          "
        >

          
          <section className="mb-12">

            <SectionHeader
              title="معلومات المؤسسة"
              colorClass="bg-purple-500"
            />

            <div
              className="
                grid
                grid-cols-1
                md:grid-cols-2
                gap-x-12
                gap-y-6
              "
            >

              <InputField
                label="اسم المؤسسة"
                name="organization_name"
                value={
                  formData.organization_name
                }
                onChange={handleChange}
                error={
                  errors.organization_name
                }
              />

              <InputField
                label="المدينة"
                name="city"
                value={formData.city}
                onChange={handleChange}
                icon={ChevronDown}
                options={gazaCityOptions}
                error={errors.city}
              />

              <InputField
                label="رقم السجل التجاري"
                name="commercial_register"
                type="number"
                value={
                  formData.commercial_register
                }
                onChange={handleChange}
                error={
                  errors.commercial_register
                }
              />

              <InputField
                label="تاريخ الإنشاء"
                name="established_at"
                type="date"
                value={
                  formData.established_at
                }
                onChange={handleChange}
                icon={Calendar}
                error={
                  errors.established_at
                }
              />

            </div>
          </section>

          
          <section className="mb-12">

            <SectionHeader
              title="بيانات التواصل"
              colorClass="bg-lime-400"
            />

            <div
              className="
                grid
                grid-cols-1
                md:grid-cols-2
                gap-x-12
                gap-y-6
              "
            >

              <InputField
                label="الإيميل"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
              />

              <InputField
                label="رقم الجوال"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                error={errors.phone}
              />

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

            </div>
          </section>

          
          <section className="mb-12">

            <SectionHeader
              title="رفع مستندات"
              colorClass="bg-orange-400"
            />

            <div
              className="
                flex
                flex-col
                md:flex-row
                justify-center
                gap-6
                mt-8
              "
            >

              <UploadBox
                title="صورة السجل التجاري"
                icon={ShieldCheck}
                file={
                  files.commercial_register_image
                }
                onChange={(e) =>
                  handleFileChange(
                    e,
                    "commercial_register_image"
                  )
                }
                onRemove={() =>
                  removeFile(
                    "commercial_register_image"
                  )
                }
                error={
                  errors.commercial_register_image
                }
              />

              <UploadBox
                title="شعار المؤسسة"
                icon={Image}
                file={files.logo_image}
                onChange={(e) =>
                  handleFileChange(
                    e,
                    "logo_image"
                  )
                }
                onRemove={() =>
                  removeFile(
                    "logo_image"
                  )
                }
                error={errors.logo_image}
              />

              <UploadBox
                title="رخصة العمل"
                icon={FileText}
                file={
                  files.work_license_image
                }
                onChange={(e) =>
                  handleFileChange(
                    e,
                    "work_license_image"
                  )
                }
                onRemove={() =>
                  removeFile(
                    "work_license_image"
                  )
                }
                error={
                  errors.work_license_image
                }
              />

            </div>
          </section>

          {/* Error */}
          {error && (
            <p
              className="
                text-red-600
                text-center
                mb-5
                font-medium
              "
            >
              {error}
            </p>
          )}

          {/* Success */}
          {success && (
            <p
              className="
                text-green-700
                text-center
                mb-5
                font-medium
              "
            >
              {success}
            </p>
          )}

          {/* Submit */}
          <div className="flex justify-center mt-10">

            <button
              type="submit"
              disabled={loading}
              className="
                bg-[#0875d1]
                text-white
                px-12
                py-3
                rounded-xl
                font-bold
                flex
                items-center
                gap-3
                hover:bg-[#1f8c82]
                transition-all
                shadow-lg
                disabled:opacity-50
                cursor-pointer
              "
            >

              {loading ? (
                <>
                  <Loader2
                    className="animate-spin"
                    size={20}
                  />
                  جاري الإنشاء...
                </>
              ) : (
                <>
                  <ArrowLeft size={20} />
                  إنشاء حساب
                </>
              )}

            </button>
          </div>

        </form>
      </main>

      {/* Footer */}
      <footer
        className="
          bg-[#0b4f86]
          text-white
          py-4
          text-center
          text-xs
        "
      >
        بياناتك مشفرة ومحمية بالكامل،
        نحن نلتزم بأعلى معايير الخصوصية
      </footer>
    </div>
  );
};

export default OrgRegisterPage;
