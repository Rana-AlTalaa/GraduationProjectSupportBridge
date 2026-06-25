import { motion } from "framer-motion";
import { CheckCircle2, MapPinned, QrCode, UserPlus } from "lucide-react";

const steps = [
  { step: "1", title: "تسجيل المستفيد", icon: UserPlus },
  { step: "2", title: "قبول الطلب وإصدار QR", icon: QrCode },
  { step: "3", title: "التحقق الميداني الذكي", icon: MapPinned },
  { step: "4", title: "إتمام العملية", icon: CheckCircle2 },
];

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.25,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.9 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const lineVariants = {
  hidden: { scaleX: 0 },
  show: {
    scaleX: 1,
    transition: { duration: 0.8, ease: "easeInOut" },
  },
};

const UserJourney = () => (
  <section className="bg-[#004d3f] py-16 md:py-20 px-4 md:px-10 text-white overflow-hidden" dir="rtl">
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-12 md:mb-16">
        <span className="inline-flex h-1.5 w-16 rounded-full bg-[#d4f00d] mb-5" />
        <h2 className="text-3xl md:text-4xl font-bold">
          رحلة المستخدم
        </h2>
      </div>

      <motion.div
        className="relative grid grid-cols-1 md:grid-cols-4 gap-5 md:gap-0"
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
      >
        <motion.div
          className="hidden md:block absolute top-12 right-[12.5%] left-[12.5%] h-1 rounded-full bg-white/15 origin-right"
          variants={lineVariants}
        />

        {steps.map((item, idx) => {
          const Icon = item.icon;
          const active = item.step === "4";

          return (
            <motion.div
              key={item.step}
              className="relative z-10"
              variants={itemVariants}
              whileHover={{ y: -6 }}
            >
              <div className="flex md:flex-col items-center gap-4 md:gap-5 rounded-2xl md:rounded-none bg-white/8 md:bg-transparent border border-white/10 md:border-0 p-4 md:p-0">
                <div
                  className={`relative w-20 h-20 md:w-24 md:h-24 rounded-2xl flex items-center justify-center shadow-lg ${
                    active
                      ? "bg-[#d4f00d] text-[#101b16]"
                      : "bg-white text-[#004d3f]"
                  }`}
                >
                  <span className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-[#0f7566] text-white text-sm font-bold flex items-center justify-center border-2 border-[#004d3f]">
                    {item.step}
                  </span>
                  <Icon size={34} strokeWidth={2.4} />
                </div>

                <div className="text-right md:text-center">
                  <h3 className="font-bold text-base md:text-lg leading-7">
                    {item.title}
                  </h3>
                  <p className="text-xs md:text-sm text-white/70 mt-1">
                    خطوة {item.step} من 4
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  </section>
);

export default UserJourney;
