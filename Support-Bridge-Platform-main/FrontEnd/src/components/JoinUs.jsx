import { Building2, ShieldCheck, UserCheck, Users } from 'lucide-react';
import { motion as Motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const roles = [
  {
    title: 'مستفيد',
    description: 'قدّم طلب الدعم وتابع حالته وسجل المساعدات الخاص بك.',
    icon: <UserCheck size={25} />,
    registerPath: '/beneficiary/create-account',
    registerLabel: 'إنشاء حساب',
  },
  {
    title: 'مؤسسة',
    description: 'أدر المشاريع والمندوبين وتابع أثر المساعدات والتسليم.',
    icon: <Building2 size={25} />,
    registerPath: '/associations/register',
    registerLabel: 'تسجيل مؤسسة',
  },
  {
    title: 'مندوب',
    description: 'تحقق من رموز المستفيدين ووثق عمليات التسليم الميداني.',
    icon: <Users size={25} />,
  },
  {
    title: 'مدير المنصة',
    description: 'راجع الطلبات وأدر الصلاحيات ومؤشرات النظام.',
    icon: <ShieldCheck size={25} />,
  },
];

const JoinUs = () => {
  const navigate = useNavigate();

  return (
    <section id="join" className="bg-[#f3f7fc] px-4 py-16 sm:px-6 md:py-20" dir="rtl">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="text-xs font-black text-[#159a63]">ابدأ من هنا</span>
          <h2 className="mt-2 text-3xl font-black text-[#092f55] md:text-4xl">واجهة مناسبة لكل دور</h2>
          <p className="mt-3 text-sm leading-7 text-slate-500">صفحة دخول واحدة تتعرف على دور حسابك وتنقلك تلقائيًا إلى الواجهة الصحيحة.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map((role, index) => (
            <Motion.article
              key={role.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.07 }}
              className="flex min-h-64 flex-col rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/5"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0875d1]">{role.icon}</span>
              <h3 className="mt-4 text-lg font-black text-[#123b59]">{role.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-7 text-slate-500">{role.description}</p>

              <div className="mt-5 grid gap-2">
                <button onClick={() => navigate('/login')} className="w-full rounded-xl bg-[#0b4f86] px-4 py-2.5 text-xs font-black text-white transition hover:bg-[#0875d1]">
                  تسجيل الدخول
                </button>
                {role.registerPath && (
                  <button onClick={() => navigate(role.registerPath)} className="w-full rounded-xl border border-[#0b4f86]/15 px-4 py-2.5 text-xs font-black text-[#0b4f86] transition hover:bg-blue-50">
                    {role.registerLabel}
                  </button>
                )}
              </div>
            </Motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default JoinUs;