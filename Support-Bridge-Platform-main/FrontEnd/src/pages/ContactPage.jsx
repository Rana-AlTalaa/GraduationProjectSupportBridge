import { useState } from "react";
import {
  Mail,
  Phone,
  Tablet,
  Loader2,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import api from "../lib/api";

const ContactPage = () => {

  // =========================
  // Form Data
  // =========================
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    phone: "",
    message: "",
  });

  // =========================
  // States
  // =========================
  const [errors, setErrors] = useState({});

  const [loading, setLoading] = useState(false);

  const [successMessage, setSuccessMessage] =
    useState("");

  const [errorMessage, setErrorMessage] =
    useState("");

  // =========================
  // Handle Change
  // =========================
  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // =========================
  // Validation
  // =========================
  const validateForm = () => {

    let newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name =
        "الرجاء إدخال الاسم";
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email.trim()) {

      newErrors.email =
        "الرجاء إدخال البريد الإلكتروني";

    } else if (
      !emailRegex.test(formData.email)
    ) {

      newErrors.email =
        "البريد الإلكتروني غير صالح";
    }

    const phoneRegex =
      /^[0-9+\s()-]{7,15}$/;

    if (!formData.phone.trim()) {

      newErrors.phone =
        "الرجاء إدخال رقم التواصل";

    } else if (
      !phoneRegex.test(formData.phone)
    ) {

      newErrors.phone =
        "رقم الهاتف غير صالح";
    }

    if (!formData.message.trim()) {

      newErrors.message =
        "الرجاء كتابة الملاحظة";

    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // =========================
  // Submit Form
  // =========================
  const handleSubmit = async (e) => {

    e.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    // Validation
    if (!validateForm()) return;

    try {

      setLoading(true);

      // =========================
      // API Request
      // =========================
      const response = await api.post(
        "/contact",
        {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          message: formData.message,
        }
      );


      setSuccessMessage(
        "تم إرسال رسالتك بنجاح"
      );

      setFormData({
        email: "",
        name: "",
        phone: "",
        message: "",
      });

    } catch (err) {

      console.log(err);

      setErrorMessage(
        "حدث خطأ أثناء إرسال الرسالة"
      );

    } finally {

      setLoading(false);

    }
  };

  return (
    <div
      className="
        min-h-screen
        flex
        flex-col
        font-sans
        text-right
      "
      dir="rtl"
    >

      <Navbar />

      <main className="flex-1">

      {/* Hero Section */}
      <section
        className="
          bg-[#cbe2df]
          relative
          overflow-hidden
          py-12
          md:py-20
          px-4
          md:px-6
          lg:px-20
        "
      >

        {/* Watermarks */}
        <div
          className="
            absolute
            top-0
            right-0
            opacity-10
            pointer-events-none
          "
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#137a71"
            strokeWidth="1"
            className="
              w-40
              h-40
              md:w-80
              md:h-80
            "
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>

        <div
          className="
            absolute
            bottom-0
            left-0
            opacity-10
            pointer-events-none
          "
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#137a71"
            strokeWidth="1"
            className="
              w-40
              h-40
              md:w-80
              md:h-80
            "
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>

        {/* Floating Icons */}
        <div
          className="
            absolute
            inset-0
            opacity-50
            pointer-events-none
            overflow-hidden
          "
        >
          {[
            {
              top: "5%",
              left: "10%",
              rotate: "15deg",
              icon: "phone",
            },
            {
              top: "10%",
              left: "60%",
              rotate: "-20deg",
              icon: "mail",
            },
            {
              top: "30%",
              left: "25%",
              rotate: "30deg",
              icon: "tablet",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="absolute text-[#137a71]"
              style={{
                top: item.top,
                left: item.left,
                transform: `rotate(${item.rotate})`,
              }}
            >
              {item.icon === "phone" && (
                <Phone size={32} />
              )}

              {item.icon === "mail" && (
                <Mail size={32} />
              )}

              {item.icon === "tablet" && (
                <Tablet size={32} />
              )}
            </div>
          ))}
        </div>

        {/* Hero Text */}
        <div
          className="
            relative
            z-10
            text-center
            py-6
            md:py-10
          "
        >

          <h1
            className="
              text-3xl
              md:text-5xl
              lg:text-6xl
              font-bold
              text-[#137a71]
              mb-2
            "
          >
            تواصل معنا
          </h1>

          <h2
            className="
              text-2xl
              md:text-4xl
              lg:text-5xl
              font-light
              text-[#137a71]
              mb-4
            "
          >
            والدعم الفني
          </h2>

          <p className="text-[#137a71]">
            فريقنا جاهز لمساعدتك
          </p>

        </div>

      </section>

      {/* Form Section */}
      <section
        className="
          bg-[#0e5c54]
          py-12
          md:py-20
          flex
          justify-center
          px-4
          md:px-6
          relative
          overflow-hidden
        "
      >

        <div
          className="
            bg-[#e8f0ef]
            rounded-3xl
            p-6
            md:p-8
            lg:p-12
            w-full
            max-w-2xl
            shadow-xl
            z-10
          "
        >

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* Email */}
            <div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="البريد الالكتروني"
                className="
                  w-full
                  bg-[#f3f4f6]
                  border
                  rounded-xl
                  px-4
                  py-4
                  text-sm
                  md:text-base
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[#28a79a]
                  text-right
                "
              />

              {errors.email && (
                <p
                  className="
                    text-red-500
                    text-sm
                    mt-2
                  "
                >
                  {errors.email}
                </p>
              )}
            </div>

            {/* Name */}
            <div>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="الاسم"
                className="
                  w-full
                  bg-[#f3f4f6]
                  border
                  rounded-xl
                  px-4
                  py-4
                  text-sm
                  md:text-base
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[#28a79a]
                  text-right
                "
              />

              {errors.name && (
                <p
                  className="
                    text-red-500
                    text-sm
                    mt-2
                  "
                >
                  {errors.name}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="رقم التواصل"
                className="
                  w-full
                  bg-[#f3f4f6]
                  border
                  rounded-xl
                  px-4
                  py-4
                  text-sm
                  md:text-base
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[#28a79a]
                  text-right
                "
              />

              {errors.phone && (
                <p
                  className="
                    text-red-500
                    text-sm
                    mt-2
                  "
                >
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Message */}
            <div>
              <textarea
                rows="5"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="ملاحظتك"
                className="
                  w-full
                  bg-[#f3f4f6]
                  border
                  rounded-xl
                  px-4
                  py-4
                  text-sm
                  md:text-base
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[#28a79a]
                  resize-none
                  text-right
                "
              />

              {errors.message && (
                <p
                  className="
                    text-red-500
                    text-sm
                    mt-2
                  "
                >
                  {errors.message}
                </p>
              )}
            </div>

            {/* Success Message */}
            {successMessage && (
              <div
                className="
                  bg-green-100
                  border
                  border-green-400
                  text-green-700
                  px-4
                  py-3
                  rounded-xl
                  text-sm
                "
              >
                {successMessage}
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div
                className="
                  bg-red-100
                  border
                  border-red-400
                  text-red-700
                  px-4
                  py-3
                  rounded-xl
                  text-sm
                "
              >
                {errorMessage}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end">

              <button
                type="submit"
                disabled={loading}
                className="
                  bg-[#28a79a]
                  text-white
                  px-8
                  md:px-10
                  py-3
                  rounded-xl
                  font-bold
                  text-sm
                  md:text-base
                  hover:bg-[#1f8b80]
                  transition-all
                  duration-300
                  disabled:opacity-50
                  disabled:cursor-not-allowed
                  flex
                  items-center
                  gap-2
                "
              >

                {loading ? (
                  <>
                    <Loader2
                      className="animate-spin"
                      size={18}
                    />
                    جاري الإرسال...
                  </>
                ) : (
                  "إرسال رسالة"
                )}

              </button>

            </div>

          </form>

        </div>

      </section>

      </main>

      <Footer />

    </div>
  );
};

export default ContactPage;
