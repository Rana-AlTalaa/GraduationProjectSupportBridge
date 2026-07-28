import { createElement, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  FolderKanban,
  Loader2,
  MapPinned,
  Plus,
  UsersRound,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../lib/api';

const COLORS = ['#0875d1', '#0aa06e', '#f59e0b', '#ef4444', '#64748b'];

const statusLabels = {
  draft: 'مسودة',
  pending: 'قيد المراجعة',
  active: 'نشط',
  completed: 'مكتمل',
  suspended: 'موقوف',
};

const statusStyles = {
  draft: 'bg-slate-100 text-slate-700',
  pending: 'bg-amber-100 text-amber-700',
  active: 'bg-emerald-100 text-emerald-700',
  completed: 'bg-blue-100 text-blue-700',
  suspended: 'bg-red-100 text-red-700',
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [institution, setInstitution] = useState({});
  const [projects, setProjects] = useState([]);
  const [delegates, setDelegates] = useState([]);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const [meResponse, projectsResponse, delegatesResponse] = await Promise.all([
          api.get('/auth/me'),
          api.get('/aid-projects', { params: { per_page: 100 } }),
          api.get('/representatives', { params: { per_page: 100 } }),
        ]);

        if (!active) return;
        setInstitution(meResponse.data.user.institution || {});
        setProjects(projectsResponse.data.data || []);
        setDelegates(delegatesResponse.data.data || []);
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || 'تعذر تحميل بيانات لوحة المؤسسة.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => { active = false; };
  }, []);

  const statistics = useMemo(() => {
    const assignments = projects.reduce((sum, project) => sum + Number(project.assignments_count || 0), 0);
    const distributions = projects.reduce((sum, project) => sum + Number(project.distributions_count || 0), 0);

    return {
      projects: projects.length,
      delegates: delegates.length,
      beneficiaries: assignments,
      efficiency: assignments ? Math.round((distributions / assignments) * 100) : 0,
    };
  }, [projects, delegates]);

  const projectStatusData = useMemo(() => {
    const grouped = projects.reduce((result, project) => {
      const status = project.status || 'draft';
      result[status] = (result[status] || 0) + 1;
      return result;
    }, {});

    return Object.entries(grouped).map(([status, value]) => ({
      name: statusLabels[status] || status,
      value,
    }));
  }, [projects]);

  const regionData = useMemo(() => {
    const grouped = projects.reduce((result, project) => {
      const region = project.target_region || 'غير محدد';
      if (!result[region]) result[region] = { region, projects: 0, beneficiaries: 0 };
      result[region].projects += 1;
      result[region].beneficiaries += Number(project.assignments_count || 0);
      return result;
    }, {});

    return Object.values(grouped).slice(0, 7);
  }, [projects]);

  const cards = [
    { label: 'إجمالي المشاريع', value: statistics.projects, icon: FolderKanban, accent: 'from-[#0875d1] to-[#0b4f86]' },
    { label: 'المناديب', value: statistics.delegates, icon: UsersRound, accent: 'from-[#0aa06e] to-[#0875d1]' },
    { label: 'المستفيدون المسجلون', value: statistics.beneficiaries, icon: MapPinned, accent: 'from-[#0b4f86] to-[#061f3d]' },
    { label: 'كفاءة التوزيع', value: `${statistics.efficiency}%`, icon: Activity, accent: 'from-[#0aa06e] to-[#0b4f86]' },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <Loader2 className="animate-spin text-[#0875d1]" size={42} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 md:px-7" dir="rtl">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] p-6 text-white shadow-xl shadow-blue-950/15 md:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-blue-100">لوحة متابعة المؤسسة</p>
            <h1 className="text-2xl font-black md:text-3xl">{institution.name || 'المؤسسة'}</h1>
            <p className="mt-2 text-sm text-white/70">
              متابعة المشاريع والمناديب وعمليات توزيع المساعدات من مكان واحد.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/associations/create-project')}
              className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-bold text-[#0b4f86] shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              <Plus size={18} />
              مشروع جديد
            </button>
            <button
              type="button"
              onClick={() => navigate('/associations/add-delegate')}
              className="flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
            >
              <Plus size={18} />
              إضافة مندوب
            </button>
          </div>
        </div>
      </section>

      {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</div>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon, accent }) => (
          <article key={label} className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <span className={`absolute inset-y-0 right-0 w-1.5 bg-gradient-to-b ${accent}`} />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">{label}</p>
                <p className="mt-2 text-3xl font-black text-[#061f3d]">{value}</p>
              </div>
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-white shadow-md`}>
                {createElement(icon, { size: 23 })}
              </span>
            </div>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <article className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4">
            <h2 className="text-lg font-black text-[#061f3d]">حالة المشاريع</h2>
            <p className="text-xs text-slate-500">توزيع المشاريع حسب الحالة الحالية</p>
          </div>
          <div className="h-72">
            {projectStatusData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={projectStatusData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={95} paddingAngle={4}>
                    {projectStatusData.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">لا توجد مشاريع لعرضها</div>
            )}
          </div>
        </article>

        <article className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-3">
          <div className="mb-4">
            <h2 className="text-lg font-black text-[#061f3d]">المشاريع والمستفيدون حسب المنطقة</h2>
            <p className="text-xs text-slate-500">مقارنة حجم العمل بين مناطق الاستهداف</p>
          </div>
          <div className="h-72">
            {regionData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionData} margin={{ top: 8, right: 5, left: 5, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="region" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="projects" name="المشاريع" fill="#0875d1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="beneficiaries" name="المستفيدون" fill="#0aa06e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">لا توجد بيانات مناطق لعرضها</div>
            )}
          </div>
        </article>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <article className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-lg font-black text-[#061f3d]">أحدث المشاريع</h2>
              <p className="text-xs text-slate-500">آخر المشاريع المضافة للمؤسسة</p>
            </div>
            <button type="button" onClick={() => navigate('/associations/projects')} className="flex items-center gap-1 text-sm font-bold text-[#0875d1] hover:text-[#0aa06e]">
              عرض الكل <ArrowLeft size={16} />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {projects.slice(0, 5).map((project) => (
              <button key={project.id} type="button" onClick={() => navigate(`/associations/project/${project.id}`)} className="flex w-full items-center justify-between gap-4 p-4 text-right transition hover:bg-blue-50/50">
                <div>
                  <p className="font-bold text-slate-800">{project.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{project.target_region || 'منطقة غير محددة'}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[project.status] || statusStyles.draft}`}>
                  {statusLabels[project.status] || project.status}
                </span>
              </button>
            ))}
            {!projects.length && <p className="p-8 text-center text-sm text-slate-400">لم تتم إضافة مشاريع بعد</p>}
          </div>
        </article>

        <article className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-lg font-black text-[#061f3d]">أحدث المناديب</h2>
              <p className="text-xs text-slate-500">فريق العمل الميداني للمؤسسة</p>
            </div>
            <button type="button" onClick={() => navigate('/associations/delegates')} className="flex items-center gap-1 text-sm font-bold text-[#0875d1] hover:text-[#0aa06e]">
              عرض الكل <ArrowLeft size={16} />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {delegates.slice(0, 5).map((delegate) => (
              <button key={delegate.id} type="button" onClick={() => navigate(`/associations/delegate/${delegate.id}`)} className="flex w-full items-center gap-3 p-4 text-right transition hover:bg-blue-50/50">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#0875d1] to-[#0aa06e] font-black text-white">
                  {delegate.user?.avatar_url
                    ? <img src={delegate.user.avatar_url} alt="" className="h-full w-full object-cover" />
                    : delegate.user?.name?.charAt(0) || 'م'}
                </span>
                <span>
                  <span className="block font-bold text-slate-800">{delegate.user?.name || 'مندوب'}</span>
                  <span className="mt-1 block text-xs text-slate-500">{delegate.region || 'منطقة غير محددة'}</span>
                </span>
              </button>
            ))}
            {!delegates.length && <p className="p-8 text-center text-sm text-slate-400">لم تتم إضافة مناديب بعد</p>}
          </div>
        </article>
      </section>
    </div>
  );
};

export default DashboardPage;