import { ArrowLeft, Building2, CheckCircle2, QrCode, ShieldCheck, Users } from 'lucide-react';
import { motion as Motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const highlights = [
  'تحقق آمن وسريع من هوية المستفيد',
  'منع تكرار الاستلام وتوثيق كل عملية',
  'ربط المؤسسات والمندوبين في منصة واحدة',
];

const stats = [
  { value: '+1,400', label: 'مستفيد مسجل', icon: <Users size={20} /> },
  { value: '+200', label: 'مؤسسة مشاركة', icon: <Building2 size={20} /> },
  { value: '100%', label: 'تتبع موثق', icon: <CheckCircle2 size={20} /> },
];

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section id="home" className="relative overflow-hidden bg-[#f3f7fc] px-4 pb-12 pt-12 sm:px-6 md:pb-16 md:pt-16" dir="rtl">
      <div className="pointer-events-none absolute -right-28 top-10 h-80 w-80 rounded-full bg-[#0875d1]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-0 h-80 w-80 rounded-full bg-[#19a276]/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <Motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0875d1]/15 bg-white px-4 py-2 text-xs font-bold text-[#0b4f86] shadow-sm">
            <ShieldCheck size={16} />
            دعم موثّق، وصول أسرع، أثر أوضح
          </span>

          <h1 className="mt-6 max-w-2xl text-4xl font-black leading-[1.35] text-[#092f55] sm:text-5xl lg:text-6xl">
            نصل الدعم إلى مستحقيه
            <span className="mt-1 block bg-gradient-to-l from-[#0875d1] to-[#159a63] bg-clip-text text-transparent">
              بشفافية وأمان
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-8 text-slate-600 sm:text-base">
            جسر الدعم منصة رقمية تربط المستفيدين بالمؤسسات والمندوبين، وتوثق رحلة المساعدة من الطلب حتى التسليم باستخدام رمز QR فريد وآمن.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/beneficiary/create-account')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#0875d1] to-[#0b5b9d] px-6 py-3 text-sm font-black text-white shadow-lg shadow-blue-900/15 transition"
            >
              إنشاء حساب مستفيد
              <ArrowLeft size={18} />
            </Motion.button>

            <button
              onClick={() => navigate('/login')}
              className="inline-flex items-center justify-center rounded-xl border border-[#0b4f86]/20 bg-white px-6 py-3 text-sm font-black text-[#0b4f86] shadow-sm transition hover:border-[#0875d1]/40 hover:bg-blue-50"
            >
              تسجيل الدخول
            </button>
          </div>

          <div className="mt-7 grid gap-2">
            {highlights.map((item, index) => (
              <Motion.div
                key={item}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + index * 0.08 }}
                className="flex items-center gap-2 text-sm font-medium text-slate-600"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-[#159a63]">
                  <CheckCircle2 size={13} />
                </span>
                {item}
              </Motion.div>
            ))}
          </div>
        </Motion.div>

        <Motion.div initial={{ opacity: 0, scale: 0.96, x: -20 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ delay: 0.15, duration: 0.6 }} className="relative mx-auto w-full max-w-lg">
          <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-[#0875d1]/15 to-[#159a63]/15 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-gradient-to-br from-[#082f55] via-[#0b5b9d] to-[#0875d1] p-6 text-white shadow-2xl shadow-blue-950/20 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white/60">هوية مستفيد رقمية</p>
                <h2 className="mt-1 text-xl font-black">رمز واحد لكل مستفيد</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/20">
                <QrCode size={27} />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-[1fr_auto] items-center gap-5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <div className="space-y-3">
                <div className="h-2.5 w-4/5 rounded-full bg-white/80" />
                <div className="h-2 w-3/5 rounded-full bg-white/35" />
                <div className="h-2 w-2/5 rounded-full bg-white/25" />
                <span className="inline-flex rounded-full bg-emerald-400/20 px-3 py-1 text-[11px] font-bold text-emerald-100 ring-1 ring-emerald-300/30">
                  حساب معتمد
                </span>
              </div>
              <div className="grid h-28 w-28 place-items-center rounded-2xl bg-white text-[#082f55] shadow-xl">
                <QrCode size={82} strokeWidth={1.5} />
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#061f3d]/35 p-3 text-xs leading-6 text-white/75">
              <ShieldCheck className="shrink-0 text-emerald-300" size={22} />
              الرمز لا يعرض البيانات الشخصية، ويستخدم للتحقق الآمن وتوثيق التسليم.
            </div>
          </div>
        </Motion.div>
      </div>

      <div className="relative mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="flex items-center justify-center gap-4 rounded-2xl border border-blue-100 bg-white px-5 py-4 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0875d1]">{stat.icon}</span>
            <div>
              <strong className="block text-xl font-black text-[#092f55]">{stat.value}</strong>
              <span className="text-xs font-medium text-slate-500">{stat.label}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Hero;