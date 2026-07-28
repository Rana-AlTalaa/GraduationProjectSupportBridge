import { useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../lib/api';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!token || !email) {
      setError('رابط إعادة تعيين كلمة المرور غير صالح.');
      return;
    }

    if (password.length < 8) {
      setError('يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.');
      return;
    }

    if (password !== confirmation) {
      setError('كلمتا المرور غير متطابقتين.');
      return;
    }

    try {
      setLoading(true);
      await api.post('/auth/reset-password', {
        email,
        token,
        password,
        password_confirmation: confirmation,
      });
      setSuccess('تم تغيير كلمة المرور بنجاح.');
      setTimeout(() => navigate('/login', { replace: true }), 1200);
    } catch (requestError) {
      setError(
        requestError.response?.data?.errors?.email?.[0]
          || requestError.response?.data?.message
          || 'تعذر تغيير كلمة المرور. قد يكون الرابط منتهي الصلاحية.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-full items-center justify-center bg-[#d3dedb] p-6" dir="rtl">
      <form onSubmit={handleSubmit} className="w-full max-w-lg rounded-3xl bg-[#0b4f86] p-8 text-white shadow-2xl md:p-10">
        <h1 className="mb-3 text-center text-3xl font-bold">إعادة تعيين كلمة المرور</h1>
        <p className="mb-8 text-center text-sm text-white/80">أدخل كلمة مرور جديدة لحساب {email || 'المستخدم'}.</p>

        <label className="mb-2 block text-sm font-medium">كلمة المرور الجديدة</label>
        <div className="relative mb-5">
          <input type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" className="w-full rounded-xl bg-white px-4 py-3 pl-12 text-gray-900 outline-none focus:ring-2 focus:ring-[#2386df]" />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}>
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <label className="mb-2 block text-sm font-medium">تأكيد كلمة المرور</label>
        <input type={showPassword ? 'text' : 'password'} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" className="mb-5 w-full rounded-xl bg-white px-4 py-3 text-gray-900 outline-none focus:ring-2 focus:ring-[#2386df]" />

        {error && <p className="mb-4 rounded-lg bg-red-900/40 p-3 text-sm text-red-100">{error}</p>}
        {success && <p className="mb-4 rounded-lg bg-green-900/40 p-3 text-sm text-green-100">{success}</p>}

        <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0875d1] py-3 font-bold transition hover:bg-[#2386df] disabled:opacity-60">
          {loading && <Loader2 className="animate-spin" size={20} />}
          حفظ كلمة المرور
        </button>
      </form>
    </main>
  );
}

