import { Shield, HeartHandshake } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.2,
      duration: 0.7,
    },
  }),
};

const Hero = () => {

  const [heroData, setHeroData] = useState({
    title1: '',
    title2: '',
    description: '',
    institutionsCount: 0,
    beneficiariesCount: 0,
    middleImage: '',
    cards: [],
  });

  useEffect(() => {

    // API CALL
    // axios.get('/api/public/hero')

    setHeroData({
      title1: 'معاً نصنع الأمل',
      title2: 'وننشر الخير',
      description:
        'منصة تفاعلية تسعى لتحقيق التكافل وإيصال الدعم بسرعة وشفافية',

      institutionsCount: 200,
      beneficiariesCount: 1400,

      middleImage:
        'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=900',

      cards: [
        {
          id: 1,
          title: 'حماية خصوصية بيانات كافة المستفيدين',
          icon: 'shield',
          bg: '#005c4b',
        },
        {
          id: 2,
          title: 'ضمان وصول الاستفادة للجميع دون استثناء',
          icon: 'heart',
          bg: '#005c4b',
        },
      ],
    });

  }, []);

  return (
    <section className="py-20 bg-[#f3f3f3] px-4 overflow-hidden" dir="rtl">

      <div className="text-center mb-14">

        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-4xl md:text-6xl font-bold text-gray-800 mb-3"
        >
          {heroData.title1}
        </motion.h1>

        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7 }}
          className="text-3xl md:text-5xl font-bold text-[#005c4b]"
        >
          {heroData.title2}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-gray-500 mt-5 max-w-2xl mx-auto"
        >
          {heroData.description}
        </motion.p>

        <button
          onClick={() =>
            document
              .getElementById('join')
              ?.scrollIntoView({ behavior: 'smooth' })
          }
          className="mt-6 bg-[#005c4b] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#01463a] transition"
        >
          ابدأ الآن
        </button>
      </div>

      <div className="max-w-7xl mx-auto flex flex-wrap lg:flex-nowrap gap-4 items-end justify-center">

        
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          whileHover={{ y: -8, scale: 1.02 }}
          className="bg-[#005c4b] text-white rounded-[24px] p-6 h-[260px] w-full sm:w-[220px] flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-28 h-28 bg-white/5 rounded-full -translate-y-10 translate-x-10" />

          <Shield className="opacity-70" size={28} />

          <p className="text-xl leading-9 text-right">
            {heroData.cards[0]?.title}
          </p>
        </motion.div>

        
        <motion.div
          custom={1}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          whileHover={{ y: -8, scale: 1.03 }}
          className="bg-[#1e9a87] text-white rounded-[24px] h-[260px] w-full sm:w-[160px] flex flex-col items-center justify-center"
        >
          <span className="text-5xl font-bold mb-3">
            +{heroData.institutionsCount}
          </span>

          <p className="text-xl">مؤسسة مشاركة</p>
        </motion.div>

        
        <motion.div
          custom={2}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          whileHover={{ scale: 1.03 }}
          className="rounded-[24px] overflow-hidden h-[170px] w-full sm:w-[260px]"
        >
          <img
            src={heroData.middleImage}
            alt="Support"
            className="w-full h-full object-cover"
          />
        </motion.div>

        
        <motion.div
          custom={3}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          whileHover={{ y: -8, scale: 1.03 }}
          className="bg-[#1e9a87] text-white rounded-[24px] h-[260px] w-full sm:w-[160px] flex flex-col items-center justify-center"
        >
          <span className="text-5xl font-bold mb-3">
            +{heroData.beneficiariesCount}
          </span>

          <p className="text-xl">مستفيد مسجل</p>
        </motion.div>

        
        <motion.div
          custom={4}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          whileHover={{ y: -8, scale: 1.02 }}
          className="bg-[#005c4b] text-white rounded-[24px] p-6 h-[260px] w-full sm:w-[220px] flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-28 h-28 bg-white/5 rounded-full -translate-y-10 translate-x-10" />

          <HeartHandshake className="opacity-70" size={28} />

          <p className="text-xl leading-9 text-right">
            {heroData.cards[1]?.title}
          </p>
        </motion.div>

      </div>
    </section>
  );
};

export default Hero;