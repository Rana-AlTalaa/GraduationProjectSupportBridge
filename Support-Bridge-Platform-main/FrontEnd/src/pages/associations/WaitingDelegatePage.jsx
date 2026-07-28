import React, { useEffect, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

import api from '../../lib/api';

const WAITING_PROJECT_KEY = 'support_bridge_waiting_project';

const readStoredWaitingProject = () => {
  try {
    const rawProject = sessionStorage.getItem(WAITING_PROJECT_KEY);

    return rawProject ? JSON.parse(rawProject) : null;
  } catch {
    sessionStorage.removeItem(WAITING_PROJECT_KEY);

    return null;
  }
};

const resolveProjectCardStatus = (status) => {
  switch (status) {
    case 'completed':
      return 'accepted';
    case 'rejected':
    case 'cancelled':
    case 'suspended':
      return 'rejected';
    default:
      return 'pending';
  }
};

const buildWaitingProject = (project, fallback = {}) => ({
  id: project?.id || fallback.projectId || null,
  project_name: project?.name || fallback.projectName || 'المشروع',
  delegate_name:
    project?.representative?.user?.name
    || fallback.delegateName
    || 'سيتم تحديده لاحقًا',
  status: resolveProjectCardStatus(project?.status),
});

const WaitingDelegatePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state || {};

  /*
  |--------------------------------------------------------------------------
  | STATES
  |--------------------------------------------------------------------------
  */

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [project, setProject] = useState(() => {
    const storedProject = readStoredWaitingProject();
    const fallbackProject = {
      projectId: locationState.projectId || storedProject?.projectId || null,
      projectName: locationState.projectName || storedProject?.projectName || '',
      delegateName: locationState.delegateName || storedProject?.delegateName || '',
    };

    return fallbackProject.projectId || fallbackProject.projectName
      ? buildWaitingProject(null, fallbackProject)
      : null;
  });

  /*
  |--------------------------------------------------------------------------
  | GET PROJECT STATUS
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const storedProject = readStoredWaitingProject();
    const fallbackProject = {
      projectId: locationState.projectId || storedProject?.projectId || null,
      projectName: locationState.projectName || storedProject?.projectName || '',
      delegateName: locationState.delegateName || storedProject?.delegateName || '',
    };

    if (fallbackProject.projectId || fallbackProject.projectName) {
      setProject(buildWaitingProject(null, fallbackProject));
      sessionStorage.setItem(WAITING_PROJECT_KEY, JSON.stringify(fallbackProject));
    }

    if (!fallbackProject.projectId) {
      setLoadError('لا يوجد مشروع محدد لعرض حالته.');
      setLoading(false);

      return undefined;
    }

    let isMounted = true;

    const fetchProjectStatus = async () => {
      try {
        const response = await api.get(`/aid-projects/${fallbackProject.projectId}`);

        if (!isMounted) return;

        const nextProject = buildWaitingProject(response.data, fallbackProject);

        setProject(nextProject);
        setLoadError('');
        sessionStorage.setItem(WAITING_PROJECT_KEY, JSON.stringify({
          projectId: nextProject.id,
          projectName: nextProject.project_name,
          delegateName: nextProject.delegate_name,
        }));
      } catch (error) {
        if (!isMounted) return;

        console.error(error);
        setLoadError(error.response?.data?.message || 'تعذر تحميل حالة المشروع.');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProjectStatus();

    const interval = setInterval(() => {
      fetchProjectStatus();
    }, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [locationState.delegateName, locationState.projectId, locationState.projectName]);

  /*
  |--------------------------------------------------------------------------
  | STATUS UI
  |--------------------------------------------------------------------------
  */

  const statusConfig = {
    pending: {
      icon: <Clock size={38} strokeWidth={1.8} />,
      title:
        'في إنتظار تسجيل المندوب المكلف بالمهمة والموافقة على التنفيذ',
      bg: 'bg-[#0b4f86]',
      border: 'border-white',
    },

    accepted: {
      icon: <CheckCircle2 size={38} strokeWidth={1.8} />,
      title:
        'قام المندوب بالموافقة على تنفيذ المهمة',
      bg: 'bg-green-700',
      border: 'border-green-200',
    },

    rejected: {
      icon: <XCircle size={38} strokeWidth={1.8} />,
      title:
        'قام المندوب برفض تنفيذ المهمة',
      bg: 'bg-red-700',
      border: 'border-red-200',
    },
  };

  const currentStatus =
    statusConfig[project?.status || 'pending'];

  return (

    <div
      className="min-h-screen flex flex-col bg-[#e7eff7]"
      dir="rtl"
    >

      {/* MAIN */}

      <main className="flex-grow flex items-center justify-center p-4 md:p-8">

        {loading ? (

          <div className="flex flex-col items-center gap-4">

            <Loader2
              size={40}
              className="animate-spin text-[#0b4f86]"
            />

            <p className="text-[#0b4f86] font-bold">
              جاري تحميل حالة المشروع...
            </p>

          </div>

        ) : (

          <div className="w-full max-w-2xl space-y-4">
            {loadError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-medium text-red-700">
                {loadError}
              </div>
            )}

            <div
              className={`${currentStatus.bg} w-full rounded-3xl p-8 md:p-12 shadow-2xl text-center`}
            >

              {/* ICON */}

              <div
                className={`w-20 h-20 mx-auto rounded-full border-2 ${currentStatus.border} flex items-center justify-center text-white bg-white/10 mb-6`}
              >
                {currentStatus.icon}
              </div>

              {/* PROJECT */}

              <div className="mb-4">

                <h2 className="text-white text-2xl font-bold mb-2">
                  {project?.project_name || 'المشروع'}
                </h2>

                <p className="text-white/70 text-sm">
                  المندوب المسؤول: {project?.delegate_name || 'سيتم تحديده لاحقًا'}
                </p>

              </div>

              {/* STATUS */}

              <h1 className="text-white text-lg md:text-2xl font-bold leading-relaxed mb-10 max-w-xl mx-auto">
                {currentStatus.title}
              </h1>

              {/* BUTTONS */}

              <div className="flex flex-col sm:flex-row gap-4 justify-center">

                <button
                  onClick={() =>
                    navigate('/associations/notifications')
                  }
                  className="bg-[#0875d1] hover:bg-[#1769aa] transition text-white px-6 py-3 rounded-xl font-bold shadow-lg min-w-[180px]"
                >
                  مراسلة المندوب
                </button>

                <button
                  onClick={() =>
                    navigate('/associations/dashboard')
                  }
                  className="border border-white text-white hover:bg-white/10 transition px-6 py-3 rounded-xl font-bold min-w-[180px]"
                >
                  العودة للرئيسية
                </button>

              </div>

            </div>
          </div>

        )}

      </main>

      {/* FOOTER */}

      <footer className="bg-[#0b4f86] text-white text-center py-4 text-xs">
        بياناتك مشفرة ومحفوظة بالكامل
      </footer>

    </div>

  );

};

export default WaitingDelegatePage;
