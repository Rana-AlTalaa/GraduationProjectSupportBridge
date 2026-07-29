import { createElement, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock3, FolderKanban, Loader2, QrCode, UsersRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../../lib/api';

const DelegateDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/dashboard/representative').then((response) => setData(response.data)).catch(() => setError('تعذر تحميل بيانات لوحة المندوب.')); }, []);
  const projectChart = useMemo(() => (data?.assistance || []).map((project) => ({ name: project.code || 'مشروع', مستفيدون: (data?.beneficiaries || []).filter((beneficiary) => beneficiary.projects?.some((item) => item.id === project.id)).length })), [data]);
  if (error) return <div className="p-8 text-center font-bold text-red-600">{error}</div>;
  if (!data) return <div className="flex min-h-[60vh] items-center justify-center text-[#0875d1]"><Loader2 className="animate-spin" size={34} /></div>;
  const stats = data.stats || {};
  const cards = [
    { label: 'إجمالي المستفيدين', value: stats.totalBeneficiaries || 0, icon: UsersRound, color: 'from-blue-500 to-[#0875d1]' },
    { label: 'المشاريع المرتبطة', value: data.assistance?.length || 0, icon: FolderKanban, color: 'from-cyan-500 to-blue-600' },
    { label: 'المساعدات المكتملة', value: stats.completedAid || 0, icon: CheckCircle2, color: 'from-emerald-500 to-[#099e78]' },
    { label: 'المساعدات المعلقة', value: stats.pendingAid || 0, icon: Clock3, color: 'from-amber-400 to-orange-500' },
  ];
  const pieData = [{ name: 'مكتملة', value: stats.completedAid || 0 }, { name: 'معلقة', value: stats.pendingAid || 0 }];
  return <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
    <section className="rounded-3xl bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] p-6 text-white shadow-lg"><p className="text-sm text-blue-100">مرحبًا بك</p><h1 className="mt-1 text-2xl font-black">{data.representative?.name || 'المندوب'}</h1><p className="mt-2 text-sm text-blue-100">{data.representative?.institution} · {data.representative?.region}</p></section>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ label, value, icon: Icon, color }) => <article key={label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-sm font-bold text-slate-500">{label}</p><p className="mt-2 text-3xl font-black text-slate-900">{value}</p></div><span className={`rounded-2xl bg-gradient-to-br ${color} p-3 text-white`}>{createElement(Icon, { size: 24 })}</span></div></article>)}</div>
    <div className="grid gap-5 lg:grid-cols-3"><section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm lg:col-span-2"><h2 className="mb-5 text-lg font-black text-slate-900">المستفيدون حسب المشروع</h2><div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={projectChart}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="مستفيدون" fill="#0875d1" radius={[8,8,0,0]} /></BarChart></ResponsiveContainer></div></section><section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm"><h2 className="mb-5 text-lg font-black">حالة التسليم</h2><div className="h-60"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={4}>{pieData.map((item, index) => <Cell key={item.name} fill={index === 0 ? '#099e78' : '#f59e0b'} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div><div className="flex justify-center gap-5 text-sm"><span className="font-bold text-emerald-600">● مكتملة</span><span className="font-bold text-amber-600">● معلقة</span></div></section></div>
    <div className="grid gap-4 sm:grid-cols-3"><button onClick={() => navigate('/delegate/beneficiaries')} className="rounded-2xl bg-white p-5 text-right font-black text-[#0b4f86] shadow-sm hover:-translate-y-0.5">عرض كل المستفيدين</button><button onClick={() => navigate('/delegate/projects')} className="rounded-2xl bg-white p-5 text-right font-black text-[#0b4f86] shadow-sm hover:-translate-y-0.5">عرض كل المشاريع</button><button onClick={() => navigate('/delegate/scanner')} className="flex items-center gap-3 rounded-2xl bg-gradient-to-l from-[#0875d1] to-[#099e78] p-5 font-black text-white shadow"><QrCode />مسح رمز QR</button></div>
  </div>;
};
export default DelegateDashboard;