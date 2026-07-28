import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";
import {
  Mail,
  ArrowRight,
  Loader2,
} from "lucide-react";

const PasswordRecovery = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isEmail = (value) => {
    return /\S+@\S+\.\S+/.test(value);
  };

  // =========================
  // Submit Recovery
  // =========================
  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("الرجاء إدخال البريد الإلكتروني");
      return;
    }

    if (!isEmail(email)) {
      setError("البريد الإلكتروني غير صحيح");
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

      setSuccess("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني");

    } catch (err) {
      console.log(err);

      if (err.response?.status === 404) {

        navigate("/login/email-error", {
          state: {
            message:
              "الحساب غير موجود، تأكد من البريد الإلكتروني المدخل",
          },
        });

      } else {

        setError(
          err.response?.data?.message || "حدث خطأ أثناء إرسال تعليمات الاستعادة"
        );

      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="bg-[#f3f4f6] flex flex-col h-full"
      dir="rtl"
    >
      {/* Main */}
      <main className="flex-grow flex items-center justify-center p-6">
        
        <div
          className="
            bg-[#005c4b]
            text-white
            p-10
            rounded-3xl
            w-full
            max-w-lg
            text-center
            shadow-2xl
          "
        >

          {/* Logo */}
          <div className="flex items-center justify-center gap-2 mb-8">
            
            <span className="text-2xl font-bold">
              جسر الدعم
            </span>

            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>

          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold mb-4">
            إعادة تعيين كلمة المرور
          </h1>

          <p
            className="
              text-sm
              mb-8
              leading-relaxed
              opacity-90
              px-4
            "
          >
            أدخل بريدك الإلكتروني المسجل وسنرسل لك رابط إعادة تعيين كلمة المرور
          </p>

          {/* Input */}
          <div className="text-right mb-6">

            <label
              className="
                block
                text-lg
                font-medium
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
                  bg-white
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

          {/* Error */}
          {error && (
            <p className="text-red-300 text-sm mb-4">
              {error}
            </p>
          )}

          {/* Success */}
          {success && (
            <p className="text-green-300 text-sm mb-4">
              {success}
            </p>
          )}

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="
              bg-[#44b39d]
              hover:bg-[#389482]
              disabled:opacity-50
              transition-all
              duration-300
              w-full
              py-4
              rounded-xl
              font-bold
              text-lg
              mb-6
              flex
              items-center
              justify-center
              gap-2
            "
          >
            {loading ? (
              <>
                <Loader2
                  className="animate-spin"
                  size={20}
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
              border-teal-400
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

export default PasswordRecovery;
