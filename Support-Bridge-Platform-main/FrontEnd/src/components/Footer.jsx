import { Share2, Mail, Phone, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const Footer = () => {
  const navigate = useNavigate();

  const [footerData, setFooterData] = useState({
    platformName: '',
    description: '',
    email: '',
    phone: '',
    location: '',
    socialLinks: {
      facebook: '',
      twitter: '',
      whatsapp: '',
    },
  });

  useEffect(() => {
    // API CALL
    // axios.get('/api/public/footer')

    setFooterData({
      platformName: 'منصة جسر الدعم',
      description:
        'المنصة الرقمية الرائدة في المنطقة العربية لتوحيد جهود العمل الخيري.',
      email: 'info@alkhair.org',
      phone: '+966 800 123 456',
      location: 'فلسطين - غزة',
      socialLinks: {
        facebook: '#',
        twitter: '#',
        whatsapp: '#',
      },
    });
  }, []);

  return (
    <footer className="bg-white border-t pt-14 text-sm px-6" dir="rtl">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 pb-12">

        <div className="flex flex-col items-end text-right">
          <h4 className="text-[#005c4b] font-bold text-lg mb-4 w-full">
            {footerData.platformName}
          </h4>

          <p className="text-gray-600 text-sm leading-7 mb-6">
            {footerData.description}
          </p>

          <div className="flex gap-5 text-[#005c4b] justify-start w-full">
            <a href={footerData.socialLinks.facebook}>
              <Share2 size={20} />
            </a>

            <a href={`mailto:${footerData.email}`}>
              <Mail size={20} />
            </a>

            <a href={`tel:${footerData.phone}`}>
              <Phone size={20} />
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <h4 className="text-[#005c4b] font-bold text-lg mb-4 w-full">
            روابط سريعة
          </h4>

          <ul className="space-y-3 text-gray-600 text-sm">
           <li 
  onClick={() => {
    navigate('/');
    setTimeout(() => {
      document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }} 
  className="hover:text-[#22a699] cursor-pointer">
  مزايا المنصة
</li>

            <li
              onClick={() => {
                navigate('/');
                setTimeout(() => {
                  document
                    .getElementById('faq')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="hover:text-[#22a699] cursor-pointer"
            >
              الأسئلة الشائعة
            </li>

            <li
              onClick={() => navigate('/login')}
              className="hover:text-[#22a699] cursor-pointer"
            >
              تسجيل الدخول
            </li>
          </ul>
        </div>

        <div className="flex flex-col items-start text-right">
          <h4 className="text-[#005c4b] font-bold text-lg mb-4 w-full">
            التواصل
          </h4>

          <ul className="space-y-4 text-gray-600 text-sm">

            <li className="flex items-center gap-2">
              <MapPin size={16} />
              {footerData.location}
            </li>

            <li className="flex items-center gap-2">
              <Mail size={16} />
              {footerData.email}
            </li>

            <li className="flex items-center gap-2">
              <Phone size={16} />
              {footerData.phone}
            </li>

          </ul>
        </div>

      </div>
    </footer>
  );
};

export default Footer;