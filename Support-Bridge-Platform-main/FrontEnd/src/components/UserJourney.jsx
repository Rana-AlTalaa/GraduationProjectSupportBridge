import { CheckCircle2, MapPinned, QrCode, ScanLine, ShieldCheck, UserPlus } from 'lucide-react';
import { motion as Motion } from 'framer-motion';

const steps = [
  { number: '01', title: 'إنشاء الحساب', text: 'يسجل المستفيد بياناته ويرفق المستندات المطلوبة.', icon: <UserPlus size={25} /> },
  { number: '02', title: 'مراجعة واعتماد', text: 'تراجع المنصة الطلب وتتأكد من اكتمال البيانات.', icon: <ShieldCheck size={25} /> },
  { number: '03', title: 'إصدار QR', text: 'يظهر رمز فريد بعد اعتماد حساب المستفيد.', icon: <QrCode size={25} /> },
  { number: '04', title: 'التحقق والتسليم', text: 'يمسح المندوب الرمز ويوثق استلام المساعدة.', icon: <CheckCircle2 size={25} /> },
];

const UserJourney = () => (
  <section className="overflow-hidden bg-gradient-to-br from-[#061f3d] via-[#0a4578] to-[#0875d1] px-4 py-16 text-white sm:px-6 md:py-20" dir="rtl">
    <div className="mx-auto max-w-7xl">
      <div className="mx-auto mb-11 max-w-2xl text-center">
        <span className="text-xs font-black text-sky-200">كيف تعمل المنصة؟</span>
        <h2 className="mt-2 text-3xl font-black md:text-4xl">رحلة واضحة من التسجيل إلى التسليم</h2>
        <p className="mt-3 text-sm leading-7 text-white/65">أربع خطوات مترابطة تضمن أن يصل الدعم للشخص الصحيح وتبقى العملية موثقة.</p>
      </div>

      <div className="relative grid gap-4 md:grid-cols-4">
        <div className="absolute right-[12%] left-[12%] top-7 hidden h-px bg-white/20 md:block" />
        {steps.map((step, index) => (
          <Motion.article
            key={step.number}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: index * 0.1 }}
            className="relative rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#0b4f86] shadow-lg">{step.icon}</span>
              <strong className="text-3xl font-black text-white/15">{step.number}</strong>
            </div>
            <h3 className="mt-5 text-lg font-black">{step.title}</h3>
            <p className="mt-2 text-sm leading-7 text-white/65">{step.text}</p>
          </Motion.article>
        ))}
      </div>

      <div className="mt-8 grid items-center gap-6 rounded-3xl border border-white/15 bg-[#061f3d]/45 p-6 md:grid-cols-[auto_1fr_auto] md:p-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-300/20">
          <ScanLine size={32} />
        </span>
        <div>
          <h3 className="text-xl font-black">ماذا يحدث عند مسح QR؟</h3>
          <p className="mt-2 text-sm leading-7 text-white/65">يتأكد النظام من هوية المستفيد، اعتماد الحساب، ارتباطه بالمشروع، وعدم تسجيل تسليم سابق قبل السماح بإتمام العملية.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-emerald-400/15 px-4 py-2 text-xs font-bold text-emerald-100 ring-1 ring-emerald-300/20">
          <MapPinned size={16} />
          تحقق لحظي
        </div>
      </div>
    </div>
  </section>
);

export default UserJourney;