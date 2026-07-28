import { BarChart3, Fingerprint, MapPinned, QrCode, ShieldCheck, Workflow } from 'lucide-react';
import { motion as Motion } from 'framer-motion';

const features = [
  {
    title: 'خصوصية وأمان',
    description: 'حماية بيانات الحسابات وإظهار الحد الأدنى اللازم أثناء التحقق.',
    icon: <ShieldCheck size={24} />,
  },
  {
    title: 'QR فريد',
    description: 'رمز خاص بكل مستفيد مع تحقق من التفعيل والاعتماد والاستحقاق.',
    icon: <QrCode size={24} />,
  },
  {
    title: 'منع التكرار',
    description: 'توثيق عمليات التسليم لمنع تكرار الاستفادة من المشروع نفسه.',
    icon: <Fingerprint size={24} />,
  },
  {
    title: 'تحقق ميداني',
    description: 'أدوات سريعة تساعد المندوب على التأكد من المستفيد في الموقع.',
    icon: <MapPinned size={24} />,
  },
  {
    title: 'إدارة مترابطة',
    description: 'ربط المؤسسات والمشاريع والمندوبين والمستفيدين في مسار واحد.',
    icon: <Workflow size={24} />,
  },
  {
    title: 'تقارير دقيقة',
    description: 'مؤشرات واضحة لمتابعة الإنجاز وقياس أثر المساعدات.',
    icon: <BarChart3 size={24} />,
  },
];

const Features = () => (
  <section id="features" className="bg-white px-4 py-16 sm:px-6 md:py-20" dir="rtl">
    <div className="mx-auto max-w-7xl">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="text-xs font-black text-[#0875d1]">لماذا جسر الدعم؟</span>
        <h2 className="mt-2 text-3xl font-black text-[#092f55] md:text-4xl">منصة واحدة لإدارة رحلة الدعم</h2>
        <p className="mt-3 text-sm leading-7 text-slate-500">أدوات عملية تقلل الوقت، تحمي البيانات، وتمنح كل جهة رؤية أوضح للعملية.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => (
          <Motion.article
            key={feature.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: index * 0.06 }}
            whileHover={{ y: -5 }}
            className="group rounded-2xl border border-slate-200 bg-[#f8fbff] p-5 transition hover:border-blue-200 hover:bg-white hover:shadow-xl hover:shadow-blue-950/5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0b4f86] to-[#0875d1] text-white shadow-md shadow-blue-900/10">
              {feature.icon}
            </span>
            <h3 className="mt-4 text-lg font-black text-[#123b59]">{feature.title}</h3>
            <p className="mt-2 text-sm leading-7 text-slate-500">{feature.description}</p>
          </Motion.article>
        ))}
      </div>
    </div>
  </section>
);

export default Features;