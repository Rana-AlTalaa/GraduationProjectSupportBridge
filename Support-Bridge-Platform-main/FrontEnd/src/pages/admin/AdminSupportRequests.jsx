import { useCallback, useEffect, useState } from 'react';
import { Eye, Headphones, Mail, RefreshCw, Search, Send } from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import api from '../../lib/api';

const statusLabels = { new: 'جديد', in_progress: 'قيد المتابعة', resolved: 'تم الرد', closed: 'مغلق' };
const statusStyle = { new: 'bg-blue-50 text-blue-700', in_progress: 'bg-amber-50 text-amber-700', resolved: 'bg-emerald-50 text-emerald-700', closed: 'bg-slate-100 text-slate-600' };

export default function AdminSupportRequests() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [summary, setSummary] = useState({});
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/support-requests', { params: { page, search: filters.search || undefined, status: filters.status || undefined } });
      setRows(data.data || []); setMeta(data.meta || {}); setSummary(data.summary || {});
    } catch (error) { setNotice(error.response?.data?.message || 'تعذر تحميل طلبات الدعم الفني.'); }
    finally { setLoading(false); }
  }, [page, filters.search, filters.status]);

  useEffect(() => { load(); }, [load]);
  const updateStatus = async (id, status) => { await api.patch(`/admin/support-requests/${id}/status`, { status }); await load(); };
  const sendReply = async () => {
    if (!reply.trim()) return setNotice('اكتب الرد قبل الإرسال.');
    setSaving(true); setNotice('');
    try { const { data } = await api.post(`/admin/support-requests/${selected.id}/reply`, { reply }); setNotice(data.message); setSelected(null); setReply(''); await load(); }
    catch (error) { setNotice(error.response?.data?.message || 'تعذر إرسال الرد عبر البريد الإلكتروني.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="flex min-h-screen bg-[#f3f7fc]" dir="rtl">
      <AdminSidebar />
      <main className="min-w-0 flex-1 px-4 pb-20 pt-44 md:px-7 md:pt-32">
        <div className="mx-auto max-w-7xl space-y-5">
          <header className="rounded-3xl bg-gradient-to-l from-[#0875d1] to-[#03947c] p-6 text-white shadow-lg"><div className="flex items-center gap-3"><Headphones size={30} /><div><h1 className="text-2xl font-black">طلبات الدعم الفني</h1><p className="mt-1 text-sm text-white/80">متابعة رسائل صفحة تواصل معنا والرد عليها بالبريد الإلكتروني</p></div></div></header>
          <section className="grid grid-cols-2 gap-3 md:grid-cols-4">{Object.entries(statusLabels).map(([key,label]) => <div key={key} className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-black text-slate-900">{summary[key] || 0}</p></div>)}</section>
          <section className="rounded-3xl bg-white p-5 shadow-sm">
            <div className="grid gap-4 md:grid-cols-[1fr_240px_auto]">
              <label className="text-sm font-bold text-slate-700">البحث بالاسم أو البريد أو الهاتف<input value={filters.search} onChange={e => { setFilters(v=>({...v,search:e.target.value})); setPage(1); }} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0875d1]" placeholder="ابحث في الطلبات..." /></label>
              <label className="text-sm font-bold text-slate-700">فلترة حسب الحالة<select value={filters.status} onChange={e => { setFilters(v=>({...v,status:e.target.value})); setPage(1); }} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"><option value="">كل الحالات</option>{Object.entries(statusLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
              <button onClick={() => { setFilters({search:'',status:''}); setPage(1); }} className="mt-auto inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 font-bold text-slate-600 hover:bg-slate-50"><RefreshCw size={18}/>إعادة ضبط</button>
            </div>
          </section>
          {notice && <div className="rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">{notice}</div>}
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-right"><thead className="bg-gradient-to-l from-[#0875d1] to-[#03947c] text-white"><tr>{['المرسل','بيانات التواصل','الرسالة','الحالة','التاريخ','الإجراء'].map(x=><th key={x} className="p-4">{x}</th>)}</tr></thead><tbody>
              {loading ? <tr><td colSpan="6" className="p-10 text-center">جاري التحميل...</td></tr> : rows.length === 0 ? <tr><td colSpan="6" className="p-10 text-center text-slate-500">لا توجد طلبات مطابقة.</td></tr> : rows.map(row => <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50"><td className="p-4 font-bold">{row.name}</td><td className="p-4 text-sm"><div>{row.email}</div><div className="text-slate-500">{row.phone}</div></td><td className="max-w-xs truncate p-4 text-slate-600">{row.message}</td><td className="p-4"><select value={row.status} onChange={e=>updateStatus(row.id,e.target.value)} className={`rounded-full px-3 py-2 text-sm font-bold ${statusStyle[row.status]}`}>{Object.entries(statusLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></td><td className="p-4 text-sm text-slate-500">{new Date(row.created_at).toLocaleDateString('ar')}</td><td className="p-4"><button onClick={()=>{setSelected(row);setReply(row.admin_reply||'');}} className="inline-flex items-center gap-2 rounded-xl bg-[#0875d1] px-4 py-2 font-bold text-white hover:bg-[#065fa9]"><Eye size={17}/>عرض ورد</button></td></tr>)}
            </tbody></table></div>
            <div className="flex items-center justify-between p-4"><span className="text-sm text-slate-500">إجمالي الطلبات: {meta.total || 0}</span><div className="flex gap-2"><button disabled={page<=1} onClick={()=>setPage(p=>p-1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">السابق</button><span className="px-3 py-2">{page} / {meta.last_page || 1}</span><button disabled={page>=meta.last_page} onClick={()=>setPage(p=>p+1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">التالي</button></div></div>
          </section>
        </div>
      </main>
      {selected && <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/55 p-4" onMouseDown={e=>e.target===e.currentTarget&&setSelected(null)}><section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><h2 className="text-xl font-black">تفاصيل طلب الدعم</h2><p className="mt-1 text-sm text-slate-500">{selected.name} — {selected.email}</p></div><button onClick={()=>setSelected(null)} className="rounded-lg px-3 py-2 hover:bg-slate-100">إغلاق</button></div><div className="my-5 rounded-2xl bg-slate-50 p-4 leading-8">{selected.message}</div><label className="text-sm font-bold text-slate-700">الرد عبر البريد الإلكتروني<textarea rows="7" value={reply} onChange={e=>setReply(e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 p-4 outline-none focus:border-[#03947c]" placeholder="اكتب رد فريق الدعم..." /></label><button disabled={saving} onClick={sendReply} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#0875d1] to-[#03947c] px-5 py-3 font-black text-white disabled:opacity-60"><Send size={18}/>{saving?'جاري الإرسال...':'إرسال الرد بالبريد'}</button></section></div>}
    </div>
  );
}
