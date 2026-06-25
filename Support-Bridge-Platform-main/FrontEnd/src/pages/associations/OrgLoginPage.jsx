import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { getHomeForRole, setSession } from '../../lib/auth';

const LoginPage = () => {
  const navigate = useNavigate();

  // =========================
  // STATES
  // =========================
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // =========================
  // HANDLE INPUTS
  // =========================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  // =========================
  // VALIDATION
  // =========================
  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'كلمة المرور مطلوبة';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // =========================
  // LOGIN
  // =========================
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const response = await api.post('/auth/login', {
        email: formData.email,
        password: formData.password,
      });

      const data = response.data;

      if (data.user.role !== 'institution_admin') {
        setErrors({
          api: 'هذا الحساب لا يملك صلاحيات مؤسسة',
        });
        return;
      }

      setSession({
        token: data.token,
        user: data.user,
      });

      navigate(getHomeForRole(data.user.role));

    } catch (error) {
      console.log(error);

      setErrors({
        api: error.response?.data?.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
      });

    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col text-right bg-[#cedbd8] h-full"
      dir="rtl"
    >

      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center pt-6 md:pt-8 lg:pt-10 pb-12 md:pb-16 lg:pb-20 overflow-hidden">

        <div className="absolute inset-0 opacity-15 pointer-events-none overflow-hidden">
          {[
            { top: '5%', left: '8%', rotate: '15deg', size: 'w-12 h-12 md:w-24 md:h-24' },
            { top: '3%', left: '45%', rotate: '-20deg', size: 'w-10 h-10 md:w-16 md:h-16' },
            { top: '2%', left: '72%', rotate: '10deg', size: 'w-10 h-10 md:w-20 md:h-20' },
            { top: '50%', left: '3%', rotate: '-15deg', size: 'w-10 h-10 md:w-20 md:h-20' },
            { top: '50%', left: '80%', rotate: '25deg', size: 'w-10 h-10 md:w-20 md:h-20' },
          ].map((item, i) => (
            <div
              key={i}
              className="absolute"
              style={{
                top: item.top,
                left: item.left,
                transform: `rotate(${item.rotate})`,
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="1.5"
                className={item.size}
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
          ))}
        </div>

        <div className="text-center z-10 px-4">
          <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-[#0c5c53] mb-1">
            سجل دخولك
          </h1>

          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-[#14a08c] mb-2 md:mb-3">
            لمنصتنا
          </h2>

          <p className="text-[#0c5c53] text-xs md:text-sm opacity-75">
            فريقنا جاهز لمساعدتك
          </p>
        </div>
      </section>

      {/* Form Section */}
      <section className="bg-[#0c5c53] flex-grow flex justify-center items-start pt-8 md:pt-10 lg:pt-12 pb-12 md:pb-16 lg:pb-24 px-4 md:px-6 relative overflow-hidden">

        <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
          {[
            { top: '5%', left: '10%', rotate: '15deg' },
            { top: '25%', left: '75%', rotate: '-20deg' },
            { top: '60%', left: '15%', rotate: '30deg' },
          ].map((item, i) => (
            <div
              key={i}
              className="absolute"
              style={{
                top: item.top,
                left: item.left,
                transform: `rotate(${item.rotate})`,
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="1"
                className="w-14 h-14 md:w-20 md:h-20"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
          ))}
        </div>

        {/* FORM */}
        <form
          onSubmit={handleLogin}
          className="bg-[#eff1f0] rounded-3xl p-5 md:p-8 lg:p-12 w-full max-w-sm md:max-w-md lg:max-w-lg shadow-2xl z-10"
        >

          <div className="flex flex-col gap-4">

            {/* EMAIL */}
            <div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="البريد الالكتروني"
                className={`w-full bg-transparent border rounded-2xl px-4 md:px-5 py-3 md:py-4 focus:outline-none focus:ring-2 placeholder:text-gray-500 text-right text-sm md:text-base text-[#0c5c53]
                ${errors.email
                    ? 'border-red-500 focus:ring-red-300'
                    : 'border-gray-400 focus:ring-[var(--color-focus-ring)]'
                  }`}
              />

              {errors.email && (
                <p className="text-red-500 text-xs mt-2 pr-2">
                  {errors.email}
                </p>
              )}
            </div>

            {/* PASSWORD */}
            <div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="كلمة المرور"
                  className={`w-full bg-transparent border rounded-2xl px-4 md:px-5 py-3 md:py-4 pl-12 focus:outline-none focus:ring-2 placeholder:text-gray-500 text-right text-sm md:text-base text-[#0c5c53]
                  ${errors.password
                      ? 'border-red-500 focus:ring-red-300'
                      : 'border-gray-400 focus:ring-[var(--color-focus-ring)]'
                    }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="text-red-500 text-xs mt-2 pr-2">
                  {errors.password}
                </p>
              )}
            </div>

            {/* API ERROR */}
            {errors.api && (
              <div className="bg-red-100 border border-red-300 text-red-600 text-sm rounded-xl p-3 text-center">
                {errors.api}
              </div>
            )}

            <div className="flex justify-start text-xs md:text-sm text-[#0c5c53]">
              <button
                type="button"
                onClick={() => navigate('/login/forgot-password')}
                className="font-semibold underline bg-transparent border-none p-0 text-inherit"
              >
                نسيت كلمة المرور؟
              </button>
            </div>

            {/* BUTTONS */}
            <div className="flex flex-col items-center gap-3 md:gap-4 pt-2">

              <button
                type="submit"
                disabled={loading}
                className="bg-[#28a79a] text-white px-6 md:px-8 py-3 rounded-xl font-bold flex items-center gap-2 md:gap-3 hover:bg-[#1f8b80] transition w-full md:w-auto justify-center text-sm md:text-base disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    جاري تسجيل الدخول...
                  </>
                ) : (
                  <>
                    <ArrowLeft size={16} className="md:w-5 md:h-5" />
                    تسجيل دخول
                  </>
                )}
              </button>

              <p className="text-[#0c5c53] text-xs md:text-sm">
                ليس لدي حساب؟{' '}
                <button
                  type="button"
                  onClick={() => navigate('/associations/register')}
                  className="font-bold cursor-pointer underline bg-transparent border-none p-0 text-inherit"
                >
                  إنشاء حساب
                </button>
              </p>

            </div>

          </div>
        </form>
      </section>
    </div>
  );
};

export default LoginPage;
