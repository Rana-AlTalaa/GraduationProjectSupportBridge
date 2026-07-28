import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Outlet, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { goBackOrHome } from '../lib/auth';
import logo from '../assets/lego.png';
import Breadcrumbs from '../components/common/Breadcrumbs';
import NotificationBellButton from '../components/NotificationBellButton';

const DEFAULT_SITE_NAME = 'جسر الدعم';
const DEFAULT_FOOTER = 'بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى معايير الخصوصية';

const PortalLayout = ({ endpoint, homePath, roleLabel, notificationPath }) => {
  const navigate = useNavigate();
  const [layoutData, setLayoutData] = useState({
    siteName: DEFAULT_SITE_NAME,
    logo,
    footerText: DEFAULT_FOOTER,
  });

  useEffect(() => {
    let active = true;

    const fetchLayoutData = async () => {
      try {
        const { data } = await api.get(endpoint);
        if (active && data) {
          setLayoutData({
            siteName: data.siteName || DEFAULT_SITE_NAME,
            logo: data.logo || logo,
            footerText: data.footerText || DEFAULT_FOOTER,
          });
        }
      } catch {
        // The local defaults keep the shared layout usable if customization is unavailable.
      }
    };

    fetchLayoutData();
    return () => { active = false; };
  }, [endpoint]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f3f7fc]" dir="rtl">
      <header className="shrink-0 border-b border-white/15 bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] px-4 py-2.5 shadow-lg shadow-[#061f3d]/10 md:px-8" dir="ltr">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goBackOrHome(navigate, homePath)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:bg-white/15"
              aria-label="الرجوع للصفحة السابقة"
            >
              <ArrowLeft size={22} />
            </button>
            {notificationPath && (
              <NotificationBellButton
                onClick={() => navigate(notificationPath)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:bg-white/15"
              />
            )}
          </div>

          <button
            type="button"
            className="flex items-center gap-3 rounded-xl p-1 text-right transition hover:bg-white/10"
            onClick={() => navigate(homePath)}
          >
            <div dir="rtl">
              <p className="text-sm font-extrabold text-white md:text-base">{layoutData.siteName}</p>
              {roleLabel && <p className="text-[10px] font-semibold text-blue-100 md:text-xs">{roleLabel}</p>}
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-md ring-1 ring-white/50">
              <img src={layoutData.logo} alt="جسر الدعم" className="h-full w-full object-contain" />
            </span>
          </button>
        </div>
      </header>

      <Breadcrumbs homePath={homePath} />

      <main className="min-h-0 flex-1 overflow-y-auto bg-[#f3f7fc]">
        <Outlet />
      </main>

      <footer className="shrink-0 bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] px-4 py-2.5 text-center text-xs text-white md:text-sm">
        {layoutData.footerText}
      </footer>
    </div>
  );
};

export default PortalLayout;