import { useRef, useState } from "react";
import {
  Loader2,
  RotateCcw,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../lib/api";
import { getHomeForRole, setSession } from "../../lib/auth";

const LogoIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#005c4b"
    strokeWidth="2"
  >
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const OtpVerification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isDelegateOtpError = location.pathname === "/login/delegate-otp-error";
  const requestedEmail = typeof location.state?.email === "string"
    ? location.state.email
    : "";
  const purpose = location.state?.purpose || (isDelegateOtpError ? "login" : undefined);

  const [emailInput, setEmailInput] = useState(requestedEmail);
  const [otp, setOtp] = useState(["", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(location.state?.message || "");
  const [success, setSuccess] = useState("");

  const inputRefs = useRef([]);

  const email = (isDelegateOtpError ? emailInput : requestedEmail).trim().toLowerCase();

  const validateDelegateEmail = () => {
    if (!isDelegateOtpError) {
      return true;
    }

    if (!email) {
      setError("أدخل البريد الإلكتروني للمندوب أولًا");
      return false;
    }

    return true;
  };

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
    if (event.key === "Backspace" && otp[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();

    const pastedData = event.clipboardData.getData("text").trim();

    if (!/^\d+$/.test(pastedData)) return;

    const otpArray = pastedData.slice(0, 5).split("");
    const newOtp = [...otp];

    otpArray.forEach((char, index) => {
      newOtp[index] = char;
    });

    setOtp(newOtp);

    const nextIndex = otpArray.length >= 5 ? 4 : otpArray.length;
    inputRefs.current[nextIndex]?.focus();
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

      const data = response.data;

      setSuccess("تم التحقق بنجاح");

      if (data.token && data.user) {
        setSession({
          token: data.token,
          user: data.user,
        });

        navigate(getHomeForRole(data.user.role));
      } else {
        navigate("/");
      }
    } catch (err) {
      if (err.response?.status === 401) {
        setError("الكود غير صحيح");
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
      setLoading(true);
      setError("");
      setSuccess("");

      await api.post("/auth/resend-otp", {
        email,
      });

      setSuccess("تم إعادة إرسال الكود");
    } catch {
      setError("فشل إعادة إرسال الكود");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col h-full bg-[#dae5e3] relative overflow-hidden"
      dir="rtl"
    >
      <div className="absolute top-0 right-0 opacity-10 pointer-events-none text-[#005c4b]">
        <LogoIcon />
      </div>

      <div className="absolute bottom-0 left-0 opacity-10 pointer-events-none text-[#005c4b]">
        <LogoIcon />
      </div>

      <main className="flex-grow flex items-center justify-center p-4 z-10">
        <div className="bg-[#005c4b] w-full max-w-md rounded-2xl p-10 flex flex-col items-center shadow-2xl">
          <div className="bg-[#d01a22] p-4 rounded-full mb-6">
            <RotateCcw
              size={40}
              strokeWidth={3}
              className="text-white"
            />
          </div>

          <h1 className="text-white text-2xl font-bold mb-2 text-center">
            التحقق من الكود
          </h1>

          <p className="text-white text-sm mb-6 text-center opacity-90">
            {isDelegateOtpError
              ? "أدخل بريد المندوب ثم رمز OTP الصحيح المرتبط به."
              : "أدخل الكود المرسل إلى بريدك الإلكتروني"}
          </p>

          {isDelegateOtpError && (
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
                  focus:ring-[#29b59f]
                "
              />
            </div>
          )}

          <div
            className="flex gap-2 mb-5"
            dir="ltr"
            onPaste={handlePaste}
          >
            {otp.map((data, index) => (
              <input
                key={index}
                type="text"
                maxLength="1"
                value={data}
                ref={(element) => {
                  inputRefs.current[index] = element;
                }}
                onChange={(event) => handleChange(event.target, index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className="
                  w-12 h-16
                  bg-[#e0e0e0]
                  border-2 border-[#d01a22]
                  rounded-lg
                  text-center
                  text-2xl
                  font-bold
                  text-gray-800
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[#29b59f]
                "
              />
            ))}
          </div>

          {error && (
            <p className="text-red-300 text-sm mb-3 text-center">
              {error}
            </p>
          )}

          {success && (
            <p className="text-green-300 text-sm mb-3 text-center">
              {success}
            </p>
          )}

          <button
            onClick={handleVerify}
            disabled={loading}
            className="
              bg-[#29b59f]
              hover:bg-teal-500
              disabled:opacity-50
              text-white
              font-bold
              py-2
              px-12
              rounded-lg
              transition-colors
              mb-4
            "
          >
            {loading ? "جاري التحقق..." : "تحقق"}
          </button>

          <button
            onClick={handleResend}
            disabled={loading}
            className="
              mt-2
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
              disabled:opacity-50
              disabled:cursor-not-allowed
              backdrop-blur-sm
            "
          >
            {loading ? (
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

export default OtpVerification;
