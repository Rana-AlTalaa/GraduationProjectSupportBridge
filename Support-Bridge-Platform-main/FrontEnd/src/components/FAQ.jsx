import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

// =======================================
// FAQ ITEM
// =======================================
const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-gray-200 bg-gray-100 rounded-lg mb-4 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 text-right font-bold text-[#0b4f86]"
      >
        {question}
        {isOpen ? <ChevronUp /> : <ChevronDown />}
      </button>

      {isOpen && (
        <div className="p-6 bg-white text-gray-600 text-sm leading-relaxed">
          {answer}
        </div>
      )}
    </div>
  );
};

// =======================================
// MAIN COMPONENT
// =======================================
const FAQ = () => {

  // =========================
  // STATES
  // =========================
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // =========================
  // FETCH FAQS
  // =========================
  const fetchFAQs = async () => {
    try {
      setLoading(true);

      // =====================================
      // BACKEND READY
      // =====================================
      /*
      const response = await axios.get('/api/faqs');

      setFaqs(response.data.data);
      */

      const fakeData = [
        {
          id: 1,
          question: 'كيف يمكنني التأكد من وصول المساعدة لمستحقيها؟',
          answer:
            'نحن في منصة جسر الدعم نلتزم بأعلى معايير الشفافية، يتم توثيق كل عملية تسليم بتقرير دوري يوضح كيفية الاستلام كما أن جميع المؤسسات المسجلة عنا مرخصة رسمياً وتخضع للرقابة.',
        },
        {
          id: 2,
          question: 'ما هو نظام جسر؟',
          answer:
            'نظام جسر هو منصة سحابية متكاملة تهدف إلى رقمنة وإدارة جميع إجراءات الموارد البشرية وشؤون الموظفين والرواتب.',
        },
        {
          id: 3,
          question: 'ما هو رمز QR وكيف يساعدنا؟',
          answer:
            'رمز الاستجابة السريعة يستخدم لتسهيل عملية التحقق السريع من بيانات المستفيد وضمان وصول الدعم للشخص الصحيح.',
        },
      ];

      setTimeout(() => {
        setFaqs(fakeData);
        setLoading(false);
      }, 800);

    } catch (err) {
      console.log(err);

      setError('حدث خطأ أثناء تحميل الأسئلة');
      setLoading(false);
    }
  };

  // =========================
  // AUTO REFRESH
  // =========================
  useEffect(() => {
    fetchFAQs();

    const interval = setInterval(() => {
      fetchFAQs();
    }, 1000 * 60 * 5);

    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="faq"
      className="py-20 px-4 max-w-4xl mx-auto"
      dir="rtl"
    >
      <h2 className="text-3xl font-bold text-center mb-12">
        الأسئلة الشائعة
      </h2>

      {/* LOADING */}
      {loading && (
        <div className="flex justify-center py-10">
          <Loader2 className="animate-spin text-[#0b4f86]" size={35} />
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="bg-red-100 border border-red-300 text-red-600 p-4 rounded-xl text-center">
          {error}
        </div>
      )}

      {/* FAQ LIST */}
      {!loading && !error && faqs.length > 0 && (
        <>
          {faqs.map((faq) => (
            <FAQItem
              key={faq.id}
              question={faq.question}
              answer={faq.answer}
            />
          ))}
        </>
      )}

      {/* EMPTY */}
      {!loading && !error && faqs.length === 0 && (
        <div className="text-center text-gray-500 py-10">
          لا توجد أسئلة حالياً
        </div>
      )}
    </section>
  );
};

export default FAQ;