import { Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { getHomeForRole, getSession, setSession } from '../../lib/auth';

const ChangeInitialPasswordPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ current_password: '', new_password: '', new_password_confirmation: '' });
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    if (form.new_password.length < 8) return setError('كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.');
    if (form.new_password !== form.new_password_confirmation) return setError('تأكيد كلمة المرور غير مطابق.');

    try {
      setSaving(true);
      const response = await api.post('/auth/change-initial-password', form);
      const session = getSession();
      setSession({ token: session.token, user: response.data.user });
      navigate(getHomeForRole(response.data.user.role), { replace: true });
    } catch (requestError) {
      const errors = requestError.response?.data?.errors;
      setError(errors?.current_password?.[0] || errors?.new_password?.[0] || requestError.response?.data?.message || 'تعذر تغيير كلمة المرور.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-full items-center justify-center bg-[#edf5f3] p-4" dir="rtl">
      <form onSubmit={submit} className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-xl sm:p-10">
        <div className="mb-7 flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-l from-[#0088A5] to-[#03947C] text-white"><ShieldCheck size={24} /></span>
          <div>
            <h1 className="text-2xl font-black text-[#123b35]">غيّر كلمة المرور الأولية</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">حفاظًا على أمان حسابك، يجب تغيير رقم الهوية المستخدم ككلمة مرور قبل متابعة استخدام المنصة.</p>
          </div>
        </div>
        <div className="space-y-4">
          {[
            ['current_password', 'كلمة المرور الحالية (رقم الهوية)'],
            ['new_password', 'كلمة المرور الجديدة'],
            ['new_password_confirmation', 'تأكيد كلمة المرور الجديدة'],
          ].map(([name, label]) => (
            <label key={name} className="block text-sm font-bold text-slate-700">
              {label}
              <div className="relative mt-2">
                <LockKeyhole size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input name={name} type={visible ? 'text' : 'password'} value={form[name]} onChange={update} autoComplete={name === 'current_password' ? 'current-password' : 'new-password'} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-4 pr-11 outline-none focus:border-[#0088A5]" required />
              </div>
            </label>
          ))}
        </div>
        <button type="button" onClick={() => setVisible((current) => !current)} className="mt-3 flex items-center gap-2 text-xs font-bold text-[#0875d1]">
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          {visible ? 'إخفاء كلمات المرور' : 'إظهار كلمات المرور'}
        </button>
        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <button disabled={saving} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#0088A5] to-[#03947C] py-3 font-black text-white disabled:opacity-60">
          {saving && <Loader2 size={18} className="animate-spin" />}
          {saving ? 'جاري الحفظ...' : 'حفظ كلمة المرور والمتابعة'}
        </button>
      </form>
    </div>
  );
};

export default ChangeInitialPasswordPage;