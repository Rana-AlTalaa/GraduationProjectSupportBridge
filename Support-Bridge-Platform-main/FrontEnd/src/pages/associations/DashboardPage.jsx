import React, { useEffect, useState } from 'react';
import {
  ArrowLeft, CheckCircle, Layers, Users, TrendingUp,
  Settings,
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import Footer from '../../components/Footer';
import NotificationBellButton from '../../components/NotificationBellButton';
import useAuthStore from '../../stores/useAuthStore';

import appLogo from '../../assets/lego.png';

const DashboardPage = () => {

  const navigate = useNavigate();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  // ================= STATES =================

  const [dashboard, setDashboard] = useState({
    association:{},
    projects:[],
    delegates:[],
    statistics:{},
  });

  // ================= API =================

  useEffect(() => { getDashboard(); }, []);

  const getDashboard = async () => {

    try {

      const [meResponse, projectsResponse, delegatesResponse] = await Promise.all([
        api.get('/auth/me'),
        api.get('/aid-projects'),
        api.get('/representatives'),
      ]);

      const institution = meResponse.data.user.institution || {};
      const projects = projectsResponse.data.data || [];
      const delegates = delegatesResponse.data.data || [];

      setDashboard({
        association: {
          name: institution.name || 'المؤسسة',
          license_number: institution.license_number || '-',
          created_at: institution.created_at
            ? new Date(institution.created_at).toLocaleDateString('ar')
            : '-',
          main_region: institution.city || institution.address || '-',
          logo: institution.logo_image_url || institution.logo_url || null,
          status: institution.status || '-',
        },

        projects: projects.map((project) => {
          const assignments = project.assignments_count || 0;
          const distributions = project.distributions_count || 0;

          return {
            id: project.id,
            title: project.name,
            region: project.target_region || '-',
            progress: assignments > 0 ? Math.round((distributions / assignments) * 100) : 0,
            date: project.starts_at
              ? new Date(project.starts_at).toLocaleDateString('ar')
              : '-',
            img: project.representative?.user?.avatar_url || null,
            imageFallback: project.representative?.user?.name || project.name || 'م',
          };
        }),

        delegates: delegates.map((delegate) => ({
          id: delegate.id,
          name: delegate.user.name,
          region: delegate.region || '-',
          date: delegate.created_at
            ? new Date(delegate.created_at).toLocaleDateString('ar')
            : '-',
          img: delegate.user?.avatar_url || null,
        })),

        statistics: {
          total_aids: projects.length.toLocaleString('ar'),
          total_beneficiaries: projects
            .reduce((sum, project) => sum + (project.assignments_count || 0), 0)
            .toLocaleString('ar'),
          distribution_efficiency: (() => {
            const assignments = projects.reduce((sum, project) => sum + (project.assignments_count || 0), 0);
            const distributions = projects.reduce((sum, project) => sum + (project.distributions_count || 0), 0);
            return assignments > 0 ? `${Math.round((distributions / assignments) * 100)}%` : '0%';
          })(),
        },
      });

    } catch (err) {
      console.log(err);
    }
  };

  // ================= HELPERS =================

  const progressColor = progress =>
    progress >= 80 ? 'bg-green-600'
    : progress >= 50 ? 'bg-yellow-500'
    : 'bg-red-500';

  const associationInitial = (dashboard.association.name || 'م')
    .trim()
    .charAt(0);

  const metrics = [
    {
      label:'إجمالي المساعدات الموزعة',
      value:dashboard.statistics.total_aids,
      unit:'مساعدة',
      icon:<Layers size={22} />,
      color:'bg-[#6d8f8a]',
    },
    {
      label:'عدد المستفيدين الكليين',
      value:dashboard.statistics.total_beneficiaries,
      unit:'مستفيد',
      icon:<Users size={22} />,
      color:'bg-[#f0c8cf]',
    },
    {
      label:'نسبة كفاءة التوزيع',
      value:dashboard.statistics.distribution_efficiency,
      unit:'',
      icon:<TrendingUp size={22} />,
      color:'bg-[#e7c27f]',
    },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-[#d4dedd] flex flex-col font-sans">

      {/* HEADER */}

      <header className="flex justify-between bg-[#0b4f86] items-center px-4 py-3 md:px-8 md:py-4 lg:px-16 lg:py-4" dir="ltr">

        <div className="flex gap-3 md:gap-4 items-center text-[#f4f4f4]">

          <button onClick={() => navigate(-1)} className="hover:opacity-70 transition-opacity cursor-pointer">
            <ArrowLeft size={22} className="md:w-6 md:h-6 lg:w-7 lg:h-7" />
          </button>

          <NotificationBellButton
            onClick={() => navigate('/associations/notifications')}
            className="bg-[#061f3d] text-white p-3 rounded-lg hover:bg-[#061f3d] transition cursor-pointer"
            iconClassName="md:w-6 md:h-6 lg:w-7 lg:h-7"
          />

          <button
            onClick={() => navigate('/associations/settings')}
            className="bg-[#061f3d] text-white p-3 rounded-lg hover:bg-[#061f3d] transition cursor-pointer"
          >
            <Settings size={22} className="md:w-6 md:h-6 lg:w-7 lg:h-7" />
          </button>

        </div>

        <div className="flex items-center gap-2">

          <span className="text-base md:text-lg lg:text-xl font-bold text-[#f9f9f9]">
            الصفحة الرئيسية
          </span>

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-black/5 md:h-12 md:w-12">
            <img src={appLogo} alt="شعار جسر الدعم" className="h-full w-full object-contain" />
          </div>

        </div>

      </header>

      {/* MAIN */}

      <main className="max-w-[1400px] mx-auto w-full px-8 py-7 space-y-7">

        {/* LOGOUT */}

        <div className="flex justify-end">

          <button
            onClick={() => {
              clearAuth();
              navigate('/login');
            }}
            className="bg-[#2386df] hover:bg-[#1769aa] transition text-white px-14 py-3 rounded-3xl text-xl shadow-sm cursor-pointer"
          >
            تسجيل خروج
          </button>

        </div>

        {/* TOP SECTION */}

        <div className="grid grid-cols-1 xl:grid-cols-[1.10fr_1fr] gap-6 items-stretch">

          {/* ASSOCIATION */}

          <div className="bg-[#b8d0cb] rounded-[22px] overflow-hidden flex flex-col">

            <div className="bg-[#8fb4d7] px-5 py-4 flex-1">

              {[
                { label:'رقم الترخيص', value:dashboard.association.license_number },
                { label:'تاريخ التأسيس', value:dashboard.association.created_at },
                { label:'المنطقة الرئيسية', value:dashboard.association.main_region },
              ].map((item,i) => (

                <div key={i} className="flex justify-between items-center py-2 border-b border-black/5 last:border-0">

                  <span className="text-[#1d4b43] text-[13px] font-bold">
                    {item.value}
                  </span>

                  <span className="text-[#e8f0ee] text-[13px]">
                    {item.label}
                  </span>

                </div>

              ))}

              <div className="flex justify-end mt-3">
                <CheckCircle size={20} className="text-[#0f8d57]" />
              </div>

            </div>

            <div className="bg-[#d7e3e0] flex flex-col items-center gap-3 py-6 px-4">

              <div className="w-[80px] h-[80px] rounded-full bg-white border-2 border-red-200 overflow-hidden flex items-center justify-center">
                {dashboard.association.logo ? (
                  <img src={dashboard.association.logo} alt={dashboard.association.name} className="w-full h-full object-contain p-1" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#1769aa] text-3xl font-bold text-white">
                    {associationInitial}
                  </div>
                )}
              </div>

              <h3 className="text-[17px] font-bold text-[#1a1a1a] text-center leading-snug">
                {dashboard.association.name}
              </h3>

              <button className="bg-[#cda45c] text-white px-7 py-1.5 rounded-full text-sm font-bold">
                {dashboard.association.status}
              </button>

            </div>

          </div>

          {/* PROJECTS */}

          <div className="rounded-[22px] bg-gradient-to-br from-[#007565] to-[#18a48e] p-5 text-white shadow-lg shadow-[#007565]/15">

            <div className="flex justify-between items-start mb-5">

              <div className="flex flex-col gap-2 items-start">

                <div className="flex gap-1.5 items-center">
                  <span className="w-10 h-1.5 rounded-full bg-[#0b4f86]" />
                  <span className="w-5 h-1.5 rounded-full bg-[#8fb4d7]" />
                </div>

                <button onClick={() => navigate('/associations/create-project')} className="bg-[#2386df] hover:bg-[#1769aa] transition text-white px-4 py-1.5 rounded-2xl text-sm font-bold cursor-pointer">
                  مساعدة جديدة
                </button>

              </div>

              <h2 className="text-[22px] font-bold text-white">
                المشاريع النشطة
              </h2>

            </div>

            <div className="space-y-3">

              {dashboard.projects.map(project => (

                <div
                  key={project.id}
                  onClick={() => navigate(`/associations/project/${project.id}`)}
                  className="bg-[#c8d9d5] rounded-[18px] px-3 py-3 flex items-center gap-3 cursor-pointer hover:bg-[#b8ceca] transition-all"
                >

                  <div className="w-[68px] h-[68px] rounded-[12px] overflow-hidden flex-shrink-0 bg-[#aec5da] flex items-center justify-center">
                    {project.img ? (
                      <img src={project.img} alt={project.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#1769aa] text-2xl font-bold text-white">
                        {project.imageFallback.trim().charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 text-right">

                    <h3 className="text-[15px] font-bold text-[#1c1c1c] mb-0.5">
                      {project.title}
                    </h3>

                    <p className="text-[12px] text-[#3a6b63] mb-2">
                      {project.region}
                    </p>

                    <div className="w-full h-[5px] bg-[#aec5da] rounded-full overflow-hidden">

                      <div
                        className={`${progressColor(project.progress)} h-full rounded-full`}
                        style={{ width:`${project.progress}%` }}
                      />

                    </div>

                    <p className="text-[11px] text-[#7f8c89] mt-1 text-left">
                      {project.date}
                    </p>

                  </div>

                </div>

              ))}

            </div>

          </div>

        </div>

        {/* DELEGATES */}

        <div className="bg-[#d7e3e0] rounded-[22px] overflow-hidden shadow-sm">

          <div className="bg-[#8fb4d7] px-8 py-5 flex justify-between items-center">

            <h2 className="text-3xl font-bold text-black">
              المندوبين الميدانيين
            </h2>

            <div className="flex items-center gap-4">

              <button
                onClick={() => navigate('/associations/add-delegate')}
                className="bg-[#2386df] hover:bg-[#1769aa] transition text-white px-4 py-1.5 rounded-2xl text-sm font-bold flex items-center gap-1 cursor-pointer"
              >
                + إضافة مندوب
              </button>

              <span className="text-[#0b4f86] text-xl font-bold">
                على رأس العمل : {dashboard.delegates.length}
              </span>

            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8">

            {dashboard.delegates.map(delegate => (

              <div
                key={delegate.id}
                onClick={() => navigate(`/associations/delegate/${delegate.id}`)}
                className="flex items-center justify-between gap-5 cursor-pointer"
              >

                <div className="w-36 h-52 rounded-3xl overflow-hidden bg-white shadow-sm flex-shrink-0">
                  {delegate.img ? (
                    <img src={delegate.img} alt={delegate.name} className="w-full h-full object-cover object-top" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#aec5da] text-4xl font-bold text-white">
                      {delegate.name?.charAt(0) || 'م'}
                    </div>
                  )}
                </div>

                <div className="text-right flex-1">

                  <h3 className="text-lg font-bold text-[#1a1a1a] mb-1">
                    {delegate.name}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {delegate.region}
                  </p>

                  <p className="text-xs text-gray-400 mt-3">
                    تاريخ الإنضمام: {delegate.date}
                  </p>

                </div>

              </div>

            ))}

          </div>

        </div>

        {/* METRICS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {metrics.map((m,i) => (

            <div key={i} className="bg-[#0b4f86] rounded-[20px] flex items-center overflow-hidden shadow-sm">

              <div className="p-5">

                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white">
                  {m.icon}
                </div>

              </div>

              <div className="flex-1 text-right py-5 pr-2">

                <p className="text-white text-sm opacity-80 mb-1">
                  {m.label}
                </p>

                <h3 className="text-white text-4xl font-bold">
                  {m.value}
                </h3>

                {m.unit && (
                  <span className="text-white/70 text-xs">
                    {m.unit}
                  </span>
                )}

              </div>

              <div className={`w-3 self-stretch ${m.color}`} />

            </div>

          ))}

        </div>

      </main>

      {/* FOOTER */}

      <Footer />

    </div>
  );
};

export default DashboardPage;
