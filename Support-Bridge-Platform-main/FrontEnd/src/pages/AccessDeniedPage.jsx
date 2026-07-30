import { ArrowRight, Home, ShieldX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/lego.png';
import { getHomeForRole, getSession } from '../lib/auth';

const themes = {
  platform_admin: 'from-[#061f3d] via-[#0b4f86] to-[#0875d1]',
  admin: 'from-[#061f3d] via-[#0b4f86] to-[#0875d1]',
  institution_admin: 'from-[#0875d1] via-[#078aab] to-[#03947c]',
  association: 'from-[#0875d1] via-[#078aab] to-[#03947c]',
  representative: 'from-[#061f3d] via-[#0875d1] to-[#03947c]',
  delegate: 'from-[#061f3d] via-[#0875d1] to-[#03947c]',
  beneficiary: 'from-[#03947c] via-[#078aab] to-[#0875d1]',
};

export default function AccessDeniedPage() {
  const navigate = useNavigate();
  const { user } = getSession();
  const theme = themes[user?.role] || themes.beneficiary;
  const home = user ? getHomeForRole(user.role) : '/login';

  return (
    <main dir="rtl" className={`relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br ${theme} p-5`}>
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
      <section className="relative w-full max-w-xl rounded-[2rem] border border-white/30 bg-white/95 p-7 text-center shadow-2xl backdrop-blur md:p-11">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200"><img src={logo} alt="جسر الدعم" className="h-full w-full object-contain" /></div>
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500"><ShieldX size={36} /></div>
        <p className="mb-2 font-bold text-[#0875d1]">403</p>
        <h1 className="text-2xl font-black text-slate-900 md:text-3xl">لا تملك صلاحية الوصول</h1>
        <p className="mx-auto mt-3 max-w-md leading-7 text-slate-600">هذه الصفحة غير متاحة لصلاحيات حسابك. يمكنك العودة إلى واجهتك الرئيسية ومتابعة استخدام النظام.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={() => navigate(home, { replace: true })} className={`inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l ${theme} px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5`}><Home size={19} />العودة إلى الرئيسية</button>
          <button onClick={() => navigate(-1)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 font-bold text-slate-700 transition hover:bg-slate-50"><ArrowRight size={19} />الصفحة السابقة</button>
        </div>
      </section>
    </main>
  );
}
