import { ArrowLeft } from 'lucide-react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../lib/api';
import { goBackOrHome } from '../lib/auth';

import logo from '../assets/lego.png';

const LoginLayout = () => {
  const navigate = useNavigate();

  const [layoutData, setLayoutData] = useState({
    siteName: 'جسر الدعم',

    logo: logo,

    footerText:
      'بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى مراحل معايير الخصوصية',
  });

  useEffect(() => {
    const fetchLayoutData = async () => {
      try {
        const res = await api.get('/public/login-layout');

        if (res.data) {
          setLayoutData({
            siteName:
              res.data.siteName ||
              'جسر الدعم',

            logo:
              res.data.logo ||
              logo,

            footerText:
              res.data.footerText ||
              'بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى مراحل معايير الخصوصية',
          });
        }
      } catch (error) {
        console.log(error);

      }
    };

    fetchLayoutData();
  }, []);

  return (
    <div
      className="h-screen flex flex-col overflow-hidden bg-[#005c4b]"
      dir="rtl"
    >

      {/* Header */}
      <header
        className="flex justify-between items-center px-4 py-3 md:px-8 md:py-4 lg:px-16 lg:py-4 border-b border-white/20 shrink-0"
        dir="ltr"
      >

        
        <div className="flex gap-3 md:gap-4 items-center text-[#fafafa]">
          <button
            onClick={() => goBackOrHome(navigate, '/')}
            className="hover:opacity-70 transition-opacity cursor-pointer"
          >
            <ArrowLeft
              size={22}
              className="md:w-6 md:h-6 lg:w-7 lg:h-7"
            />
          </button>
        </div>

        
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <span className="text-base md:text-lg lg:text-xl font-bold text-[#f4f4f4]">
            {layoutData.siteName}
          </span>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-black/5 md:h-12 md:w-12">
            <img
              src={layoutData.logo}
              alt="Support Bridge Platform"
              className="w-full h-full object-contain drop-shadow-sm"
            />
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#005c4b] py-3 md:py-4 px-4 text-center shrink-0">
        <p className="text-white text-xs md:text-sm">
          {layoutData.footerText}
        </p>
      </footer>

    </div>
  );
};

export default LoginLayout;
