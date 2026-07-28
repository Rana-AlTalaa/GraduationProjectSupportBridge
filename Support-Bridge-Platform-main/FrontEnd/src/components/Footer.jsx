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
    <footer className="border-t border-white/10 bg-gradient-to-br from-[#061f3d] via-[#0b4f86] to-[#0875d1] px-6 pt-14 text-sm text-white" dir="rtl">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 pb-12">

        <div className="flex flex-col items-end text-right">
          <h4 className="mb-4 w-full text-lg font-bold text-white">
            {footerData.platformName}
          </h4>

          <p className="mb-6 text-sm leading-7 text-white/65">
            {footerData.description}
          </p>

          <div className="flex w-full justify-start gap-5 text-sky-100">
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
          <h4 className="mb-4 w-full text-lg font-bold text-white">
            روابط سريعة
          </h4>

          <ul className="space-y-3 text-sm text-white/65">
           <li 
  onClick={() => {
    navigate('/');
    setTimeout(() => {
      document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }} 
  className="cursor-pointer transition hover:text-white">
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
              className="cursor-pointer transition hover:text-white"
            >
              الأسئلة الشائعة
            </li>

            <li
              onClick={() => navigate('/login')}
              className="cursor-pointer transition hover:text-white"
            >
              تسجيل الدخول
            </li>
          </ul>
        </div>

        <div className="flex flex-col items-start text-right">
          <h4 className="mb-4 w-full text-lg font-bold text-white">
            التواصل
          </h4>

          <ul className="space-y-4 text-sm text-white/65">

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