import { useEffect, useState } from 'react';
import {
  Shield,
  MapPin,
  Users,
  BarChart3,
  Zap,
  Globe,
  Loader2,
} from 'lucide-react';

// ======================================
// ICONS MAP
// ======================================
const iconMap = {
  shield: <Shield size={28} />,
  map: <MapPin size={28} />,
  users: <Users size={28} />,
  chart: <BarChart3 size={28} />,
  zap: <Zap size={28} />,
  globe: <Globe size={28} />,
};

// ======================================
// MAIN COMPONENT
// ======================================
const Features = () => {

  // =========================
  // STATES
  // =========================
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // =========================
  // FETCH FEATURES
  // =========================
  const fetchFeatures = async () => {
    try {
      setLoading(true);

      // =====================================
      // BACKEND READY
      // =====================================
      /*
      const response = await axios.get('/api/features');

      setFeatures(response.data.data);
      */

      const fakeFeatures = [
        {
          id: 1,
          title: "أمان وخصوصية البيانات",
          desc: "نضمن حماية كاملة لبيانات المستفيدين والجهات المانحة",
          icon: "shield",
        },
        {
          id: 2,
          title: "تغطية شاملة للمناطق",
          desc: "الوصول إلى الفئات الأكثر احتياجاً في مختلف المناطق",
          icon: "map",
        },
        {
          id: 3,
          title: "تعزيز روح التكافل",
          desc: "بناء جسور الثقة بين المتبرعين والمحتاجين",
          icon: "users",
        },
        {
          id: 4,
          title: "قياس الأثر الإنساني",
          desc: "تقارير دقيقة تعكس مدى التطور والنجاح",
          icon: "chart",
        },
        {
          id: 5,
          title: "تتبع المساعدات لحظياً",
          desc: "نظام ذكي لمتابعة حركة المساعدات",
          icon: "zap",
        },
        {
          id: 6,
          title: "سرعة الاستجابة",
          desc: "تقليل وقت الانتظار من خلال نظام QR المبتكر",
          icon: "globe",
        },
      ];

      setTimeout(() => {
        setFeatures(fakeFeatures);
        setLoading(false);
      }, 700);

    } catch (err) {
      console.log(err);

      setError('حدث خطأ أثناء تحميل المزايا');
      setLoading(false);
    }
  };

  // =========================
  // AUTO FETCH
  // =========================
  useEffect(() => {
    fetchFeatures();
  }, []);

  return (
    <section
      className="bg-[#004d3f] py-20 px-10 text-white"
      dir="rtl"
       id="features"   // ← أضف هاد
    >

      <h2 className="text-3xl font-bold text-center mb-12">
        مزايا المنصة
      </h2>

      {/* LOADING */}
      {loading && (
        <div className="flex justify-center py-10">
          <Loader2 className="animate-spin text-white" size={35} />
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="bg-red-100 border border-red-300 text-red-600 p-4 rounded-xl text-center max-w-xl mx-auto">
          {error}
        </div>
      )}

      {/* FEATURES */}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">

          {features.map((f) => (
            <div
              key={f.id}
              className="border border-teal-700 p-8 rounded-xl hover:bg-[#005c4b] transition-colors flex items-start justify-between gap-4"
            >

              <div className="flex-1">
                <h3 className="text-xl font-bold mb-2">
                  {f.title}
                </h3>

                <p className="text-teal-100 text-sm leading-relaxed">
                  {f.desc}
                </p>
              </div>

              <div className="text-[#44b39d] shrink-0">
                {iconMap[f.icon]}
              </div>

            </div>
          ))}

        </div>
      )}
    </section>
  );
};

export default Features;