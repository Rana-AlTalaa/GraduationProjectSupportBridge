import { ArrowLeft, Eye, EyeOff, HeartHandshake, Loader2, LockKeyhole, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { motion as Motion } from 'framer-motion';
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

      if (data.token && data.user) {
        setSession({ token: data.token, user: data.user });
        navigate(getHomeForRole(data.user.role), { replace: true });
        return;
      }
      if (data.requires_otp) {
        navigate('/login/verify', {
          state: {
            email: data.email || formData.email.trim().toLowerCase(),
            purpose: 'login',
            demoOtp: data.demo_otp || '',
          },
        });
        return;
      }

      setErrors({ api: 'تعذر بدء التحقق بخطوتين. حاول مرة أخرى.' });
    } catch (error) {
      console.log(error);

      setErrors({
        api: error.response?.data?.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
      });

    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) => [
    'w-full rounded-xl border bg-slate-50 py-3 pr-11 text-sm text-[#123b35] outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4',
    field === 'password' ? 'pl-12' : 'pl-4',
    errors[field]
      ? 'border-red-400 focus:border-red-400 focus:ring-red-100'
      : 'border-slate-200 focus:border-[#20a38f] focus:ring-[#20a38f]/10',
  ].join(' ');

  return (
    <div className="relative min-h-full overflow-hidden bg-[#edf5f3] px-4 py-6 sm:px-6 md:py-8" dir="rtl">
      <Motion.div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#1e9a87]/20 blur-3xl" animate={{ x: [0, -18, 0], y: [0, 14, 0], scale: [1, 1.08, 1] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} />
      <Motion.div aria-hidden="true" className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#0875d1]/15 blur-3xl" animate={{ x: [0, 22, 0], y: [0, -16, 0], scale: [1, 1.1, 1] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} />

      <Motion.div initial={{ opacity: 0, y: 24, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_24px_70px_rgba(0,75,66,0.16)] lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#004d43] via-[#0b4f86] to-[#0e8f7d] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -left-16 top-16 h-52 w-52 rounded-full border border-white/10" />
          <div className="absolute -left-8 top-24 h-36 w-36 rounded-full border border-white/10" />
          <Motion.div aria-hidden="true" className="absolute bottom-12 left-10 h-20 w-20 rounded-3xl bg-white/10" animate={{ rotate: [0, 8, 0], y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />

          <div className="relative">
            <Motion.div initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.18, duration: 0.45 }} className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold backdrop-blur">
              <Sparkles size={15} />
              منصة إنسانية تجمعنا
            </Motion.div>
            <Motion.h1 initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25, duration: 0.48 }} className="max-w-sm text-3xl font-black leading-[1.45]">أهلًا بعودتك إلى جسر الدعم</Motion.h1>
            <Motion.p initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.32, duration: 0.48 }} className="mt-4 max-w-sm text-sm leading-7 text-white/75">ادخل إلى حسابك لمتابعة طلباتك وخدماتك بأمان وسهولة.</Motion.p>
          </div>

          <div className="relative grid gap-3">
            <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42 }} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3.5 text-sm backdrop-blur-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><ShieldCheck size={18} /></span>
              بياناتك محفوظة ومشفّرة
            </Motion.div>
            <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52 }} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3.5 text-sm backdrop-blur-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><HeartHandshake size={18} /></span>
              وصول سريع إلى خدمات الدعم
            </Motion.div>
          </div>
        </section>

        <section className="p-6 sm:p-9 lg:p-12">
          <div className="mx-auto max-w-md">
            <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }} className="mb-7">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e5f5f2] text-[#0b4f86] lg:hidden"><HeartHandshake size={25} /></div>
              <p className="mb-1 text-xs font-bold tracking-wide text-[#159884]">مرحبًا بعودتك</p>
              <h2 className="text-2xl font-black text-[#123b35] sm:text-3xl">تسجيل الدخول</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">أدخل بيانات حسابك للمتابعة إلى المنصة.</p>
            </Motion.div>

            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              <Motion.label initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="block">
                <span className="mb-2 block text-sm font-bold text-[#294b45]">البريد الإلكتروني</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input type="email" name="email" value={formData.email} onChange={handleChange} autoComplete="email" placeholder="name@example.com" className={inputClass('email')} />
                </div>
                {errors.email && <span className="mt-1.5 block text-xs font-medium text-red-600">{errors.email}</span>}
              </Motion.label>

              <Motion.label initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.29 }} className="block">
                <span className="mb-2 block text-sm font-bold text-[#294b45]">كلمة المرور</span>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} autoComplete="current-password" placeholder="أدخل كلمة المرور" className={inputClass('password')} />
                  <button type="button" onClick={() => setShowPassword((current) => !current)} className="absolute left-3 top-1/2 flex -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-[#0b4f86]" aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <span className="mt-1.5 block text-xs font-medium text-red-600">{errors.password}</span>}
              </Motion.label>

              <div className="flex justify-end">
                <button type="button" onClick={() => navigate('/login/forgot-password')} className="text-xs font-bold text-[#087b6b] transition hover:text-[#0b4f86] hover:underline">نسيت كلمة المرور؟</button>
              </div>

              {errors.api && (
                <Motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-xs font-medium text-red-700">{errors.api}</Motion.div>
              )}

              <Motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.36 }} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#159a63] to-[#0875d1] px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-[#0875d1]/20 transition hover:shadow-xl hover:shadow-[#0875d1]/25 disabled:cursor-not-allowed disabled:opacity-65">
                {loading ? <><Loader2 className="animate-spin" size={18} />جاري تسجيل الدخول...</> : <>تسجيل الدخول<ArrowLeft size={18} /></>}
              </Motion.button>

              <p className="pt-2 text-center text-xs text-slate-500">
                ليس لديك حساب؟{' '}
                <button type="button" onClick={() => navigate('/beneficiary/create-account')} className="font-black text-[#087b6b] transition hover:text-[#0b4f86] hover:underline">إنشاء حساب جديد</button>
              </p>
            </form>
          </div>
        </section>
      </Motion.div>
    </div>
  );
};

export default LoginPage;
