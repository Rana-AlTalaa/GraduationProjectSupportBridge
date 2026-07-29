import { useRef, useState } from "react";
import {
  Check,
  Loader2,
  RotateCcw,
} from "lucide-react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";
import api from "../../lib/api";
import { getHomeForRole, setSession } from "../../lib/auth";

const VerificationPage = ({
  title = "تم إرسال رابط الاستعادة بنجاح",
  subtitle = "ادخل الكود المرسل لك",
  buttonText = "تحقق",
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isDelegateVerification = location.pathname === "/login/delegate-verify";
  const requestedEmail = typeof location.state?.email === "string"
    ? location.state.email
    : "";
  const purpose = location.state?.purpose || (isDelegateVerification ? "login" : undefined);

  const [emailInput, setEmailInput] = useState(requestedEmail);
  const [otp, setOtp] = useState(["", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const demoOtp = location.state?.demoOtp || '';

  const inputRefs = useRef([]);

  const email = (isDelegateVerification ? emailInput : requestedEmail).trim().toLowerCase();

  const handleChange = (element, index) => {
    const value = element.value;

    if (isNaN(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value !== "" && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();

    const pastedData = event.clipboardData.getData("text");

    if (!/^\d+$/.test(pastedData)) return;

    const otpArray = pastedData.slice(0, 5).split("");
    const newOtp = [...otp];

    otpArray.forEach((char, index) => {
      newOtp[index] = char;
    });

    setOtp(newOtp);
    inputRefs.current[otpArray.length - 1]?.focus();
  };

  const validateDelegateEmail = () => {
    if (!isDelegateVerification) {
      return true;
    }

    if (!email) {
      setError("أدخل البريد الإلكتروني للمندوب أولًا");
      return false;
    }

    return true;
  };

  const handleVerify = async () => {
    const code = otp.join("");

    if (!validateDelegateEmail()) {
      return;
    }

    if (code.length !== 5) {
      setError("الرجاء إدخال الكود كامل");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await api.post("/auth/verify-otp", {
        email,
        otp: code,
        purpose,
      });

      setSuccess("تم التحقق بنجاح");

      const data = response.data;

      if (data.token && data.user) {
        setSession({
          token: data.token,
          user: data.user,
        });

        navigate(data.user.must_change_password ? '/login/change-initial-password' : getHomeForRole(data.user.role), { replace: true });
        return;
      }

      navigate("/", { replace: true, state: { email, otp: code } });
    } catch (err) {
      if (err.response?.status === 401) {
        navigate(
          isDelegateVerification ? "/login/delegate-otp-error" : "/login/otp-error",
          {
            state: {
              email,
              purpose,
              message: "الكود الذي أدخلته غير صحيح",
            },
          },
        );
      } else if (err.response?.status === 410) {
        setError("انتهت صلاحية الكود");
      } else {
        setError("حدث خطأ أثناء التحقق");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!validateDelegateEmail()) {
      return;
    }

    try {
      setResendLoading(true);
      setError("");
      setSuccess("");

      await api.post("/auth/resend-otp", {
        email,
        purpose: purpose || 'login',
      });

      setSuccess("تم إعادة إرسال الكود بنجاح");
    } catch {
      setError("فشل إعادة إرسال الكود");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col h-full bg-[#d6e2ee]"
      dir="rtl"
    >
      <main
        className="
          flex-grow
          flex
          items-center
          justify-center
          p-6
          relative
          overflow-hidden
        "
      >
        <div
          className="
            absolute
            inset-0
            opacity-10
            pointer-events-none
            overflow-hidden
          "
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0b4f86"
            strokeWidth="1.5"
            className="absolute top-8 right-8 w-40 h-40"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0b4f86"
            strokeWidth="1.5"
            className="absolute bottom-8 left-8 w-40 h-40"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>

        <div
          className="
            bg-[#0b4f86]
            w-full
            max-w-md
            rounded-xl
            p-10
            flex
            flex-col
            items-center
            text-center
            shadow-2xl
            z-10
          "
        >
          <div
            className="
              bg-white
              rounded-full
              w-24
              h-24
              flex
              items-center
              justify-center
              mb-8
            "
          >
            <Check
              size={48}
              className="text-[#0b4f86]"
              strokeWidth={4}
            />
          </div>

          <h1 className="text-white text-2xl font-bold mb-2">
            {isDelegateVerification ? "دخول المندوب" : title}
          </h1>

          <p className="text-gray-200 text-sm mb-6">
            {isDelegateVerification
              ? "أدخل بريد المندوب ثم رمز OTP الذي تم تعيينه له."
              : subtitle}
          </p>

          {isDelegateVerification && (
            <div className="w-full mb-6 text-right">
              <label className="block text-white text-sm font-semibold mb-2">
                البريد الإلكتروني للمندوب
              </label>
              <input
                type="email"
                dir="ltr"
                value={emailInput}
                onChange={(event) => {
                  setEmailInput(event.target.value);
                  setError("");
                  setSuccess("");
                }}
                placeholder="delegate@example.com"
                className="
                  w-full
                  rounded-lg
                  border
                  border-white/20
                  bg-white
                  px-4
                  py-3
                  text-gray-800
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[#2386df]
                "
              />
            </div>
          )}

          <div
            className="flex gap-3 mb-5"
            dir="ltr"
            onPaste={handlePaste}
          >
            {otp.map((data, index) => (
              <input
                key={index}
                type="text"
                maxLength="1"
                ref={(element) => {
                  inputRefs.current[index] = element;
                }}
                value={data}
                onChange={(event) => handleChange(event.target, index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className="
                  w-14
                  h-16
                  bg-[#d1d1d1]
                  rounded-lg
                  text-center
                  text-2xl
                  font-bold
                  text-gray-800
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[#2386df]
                "
              />
            ))}
          </div>

          {error && (
            <p className="text-red-300 text-sm mb-4">
              {error}
            </p>
          )}

          {demoOtp && (
            <div className="mb-4 w-full rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800">
              رمز التحقق التجريبي: <span dir="ltr" className="font-mono text-lg">{demoOtp}</span>
            </div>
          )}
          {success && (
            <p className="text-green-300 text-sm mb-4">
              {success}
            </p>
          )}

          <button
            onClick={handleVerify}
            disabled={loading}
            className="
              bg-[#2386df]
              text-white
              px-12
              py-3
              rounded-lg
              font-bold
              text-lg
              hover:bg-[#1769aa]
              disabled:opacity-50
              transition-all
              duration-300
              flex
              items-center
              justify-center
              gap-2
              mb-5
            "
          >
            {loading ? (
              <>
                <Loader2
                  className="animate-spin"
                  size={20}
                />
                جاري التحقق...
              </>
            ) : (
              buttonText
            )}
          </button>

          <button
            onClick={handleResend}
            disabled={resendLoading}
            className="
              mt-2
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
              disabled:opacity-50
              disabled:cursor-not-allowed
              backdrop-blur-sm
            "
          >
            {resendLoading ? (
              <>
                <Loader2
                  className="animate-spin"
                  size={16}
                />
                جاري الإرسال...
              </>
            ) : (
              <>
                <RotateCcw size={16} />
                إعادة إرسال الكود
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
};

export default VerificationPage;
