import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { setSession } from '../../lib/auth';

const AdminLoginPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setErrors((prev) => ({
      ...prev,
      [e.target.name]: '',
    }));
  };

  const handleLogin = async () => {
    let validationErrors = {};

    if (!formData.email) {
      validationErrors.email = 'البريد الإلكتروني مطلوب';
    }

    if (!formData.password) {
      validationErrors.password = 'كلمة المرور مطلوبة';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {

      setLoading(true);

      

      const response = await api.post('/auth/login', formData);

      if (response.data.user.role !== 'platform_admin') {
        setErrors({
          general: 'هذا الحساب لا يملك صلاحيات مدير المنصة',
        });
        return;
      }

      setSession({
        token: response.data.token,
        user: response.data.user,
      });

      navigate('/admin/dashboard');

    } catch (error) {

      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }

      else if (error.response?.data?.message) {
        setErrors({
          general: error.response.data.message,
        });
      }

      else {
        setErrors({
          general: 'حدث خطأ أثناء تسجيل الدخول',
        });
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col h-full text-right bg-[#cedbd8]"
      dir="rtl"
    >

      <section className="relative flex flex-col items-center justify-center pt-6 md:pt-8 lg:pt-10 pb-12 md:pb-16 lg:pb-20 overflow-hidden">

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

      <section className="bg-[#0c5c53] flex-grow flex justify-center items-start pt-8 md:pt-10 lg:pt-12 pb-12 md:pb-16 lg:pb-24 px-4 md:px-6 relative overflow-hidden">

        <div className="bg-[#eff1f0] rounded-3xl p-5 md:p-8 lg:p-12 w-full max-w-sm md:max-w-md lg:max-w-lg shadow-2xl z-10">

          <div className="flex flex-col gap-3 md:gap-4 lg:gap-5">

            {/* Email */}
            <div>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="البريد الالكتروني"
                className="w-full bg-transparent border border-gray-400 rounded-2xl px-4 md:px-5 py-2.5 md:py-3 lg:py-4 focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] placeholder:text-gray-500 text-right text-sm md:text-base text-[#0c5c53]"
              />

              {errors.email && (
                <p className="text-red-500 text-xs mt-1 text-right">
                  {errors.email}
                </p>
              )}

            </div>

            {/* Password */}
            <div>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="كلمة المرور"
                className="w-full bg-transparent border border-gray-400 rounded-2xl px-4 md:px-5 py-2.5 md:py-3 lg:py-4 focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] placeholder:text-gray-500 text-right text-sm md:text-base text-[#0c5c53]"
              />

              {errors.password && (
                <p className="text-red-500 text-xs mt-1 text-right">
                  {errors.password}
                </p>
              )}

            </div>

            <div className="flex justify-start text-xs md:text-sm text-[#0c5c53]">
              <button
                type="button"
                onClick={() => navigate('/login/forgot-password')}
                className="font-semibold underline bg-transparent border-none p-0 text-inherit"
              >
                نسيت كلمة المرور؟
              </button>
            </div>

            {/* General Error */}
            {errors.general && (
              <div className="bg-red-100 border border-red-300 text-red-600 text-sm rounded-xl p-3 text-center">
                {errors.general}
              </div>
            )}

            {/* Button */}
            <div className="flex flex-col items-center gap-3 md:gap-4 pt-1 md:pt-2">

              <button
                type="button"
                onClick={handleLogin}
                disabled={loading}
                className="bg-[#28a79a] text-white px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold flex items-center gap-2 md:gap-3 hover:bg-[#1f8b80] transition w-full md:w-auto justify-center text-sm md:text-base disabled:opacity-50"
              >

                <ArrowLeft
                  size={16}
                  className="md:w-5 md:h-5"
                />

                {loading ? 'جاري التحقق...' : 'تسجيل دخول'}

              </button>

            </div>

          </div>

        </div>

      </section>

    </div>
  );
};

export default AdminLoginPage;
