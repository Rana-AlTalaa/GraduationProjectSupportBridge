import { useState } from "react";
import { RotateCcw, ArrowRight, Loader2, Mail } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../lib/api";

const LogoIcon = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const PasswordErrorState = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const message =
    location.state?.message ||
    "البريد الإلكتروني غير صحيح";

  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  // =========================
  // Validate Email
  // =========================
  const isEmail = (value) => {
    return /\S+@\S+\.\S+/.test(value);
  };

  // =========================
  // Resubmit Recovery Request
  // =========================
  const handleSubmit = async () => {
    setError("");

    // Empty Input
    if (!email.trim()) {
      setError(
        "الرجاء إدخال البريد الإلكتروني"
      );
      return;
    }

    // Invalid Input
    if (!isEmail(email)) {
      setError(
        "البريد الإلكتروني غير صالح"
      );
      return;
    }

    try {
      setLoading(true);

      // =========================
      // API Request
      // =========================
      await api.post('/auth/forgot-password', {
        identifier: email,
      });

      navigate("/login/forgot-password", {
        state: {
          message: "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني",
        },
      });

    } catch (err) {
      console.log(err);

      if (err.response?.status === 404) {

        setError(
          "الحساب غير موجود، تأكد من البريد الإلكتروني المدخل"
        );

      } else {

        setError(
          "حدث خطأ أثناء إرسال تعليمات الاستعادة"
        );

      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="
        bg-[#d3dedb]
        flex
        flex-col
        h-full
        relative
        overflow-hidden
      "
      dir="rtl"
    >

      {/* Watermarks */}
      <div
        className="
          absolute
          top-0
          right-0
          opacity-10
          text-[#0b4f86]
          pointer-events-none
        "
      >
        <LogoIcon size={300} />
      </div>

      <div
        className="
          absolute
          bottom-0
          left-0
          opacity-10
          text-[#0b4f86]
          pointer-events-none
        "
      >
        <LogoIcon size={250} />
      </div>

      {/* Main */}
      <main
        className="
          flex-grow
          flex
          items-center
          justify-center
          p-6
          z-10
        "
      >
        <div
          className="
            bg-[#0b4f86]
            text-white
            p-10
            rounded-2xl
            w-full
            max-w-lg
            text-center
            shadow-2xl
          "
        >

          {/* Error Icon */}
          <div className="flex justify-center mb-8">

            <div
              className="
                bg-[#cc1d1d]
                w-32
                h-32
                rounded-full
                flex
                items-center
                justify-center
                shadow-lg
              "
            >
              <RotateCcw
                size={64}
                strokeWidth={3}
                className="text-white"
              />
            </div>

          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold mb-3">
            البريد الإلكتروني خاطئ
          </h1>

          <p
            className="
              text-sm
              font-medium
              mb-8
              opacity-90
            "
          >
            {message}
          </p>

          {/* Input */}
          <div className="text-right mb-6">

            <label
              className="
                block
                text-lg
                font-normal
                mb-3
              "
            >
              البريد الإلكتروني
            </label>

            <div className="relative">

              <div
                className="
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-gray-400
                "
              >
                <Mail size={20} />
              </div>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="example@gmail.com"
                className="
                  w-full
                  bg-[#eeeeee]
                  h-14
                  rounded-xl
                  px-4
                  pl-12
                  text-gray-800
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[var(--color-focus-ring)]
                  transition-all
                "
              />

            </div>

          </div>

          {/* Error Message */}
          {error && (
            <p className="text-red-300 text-sm mb-4">
              {error}
            </p>
          )}

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="
              bg-[#0875d1]
              hover:bg-[#2386df]
              disabled:opacity-50
              transition-all
              duration-300
              px-7
              py-3
              rounded-xl
              font-bold
              text-sm
              mb-6
              flex
              items-center
              justify-center
              gap-2
              mx-auto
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
              <>
                إرسال تعليمات الاستعادة
              </>
            )}
          </button>

          {/* Back To Login */}
          <button
            onClick={() => navigate("/login")}
            className="
              mx-auto
              flex
              items-center
              gap-2
              px-5
              py-2.5
              rounded-xl
              border
              border-blue-400
              bg-white/10
              hover:bg-white/20
              text-white
              text-sm
              font-medium
              transition-all
              duration-300
              backdrop-blur-sm
            "
          >
            <ArrowRight size={16} />
            العودة لصفحة تسجيل الدخول
          </button>

        </div>
      </main>
    </div>
  );
};

export default PasswordErrorState;
