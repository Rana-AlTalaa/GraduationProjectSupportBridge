import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  UserRoundCheck,
  UsersRound,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { gazaCityOptions } from '../../data/gazaLocations';

const statusOptions = [
  { value: 'available', label: 'متفرغ' },
  { value: 'busy', label: 'في مهمة' },
  { value: 'suspended', label: 'موقوف' },
];

const statusMeta = {
  available: { label: 'متفرغ', className: 'bg-emerald-100 text-emerald-700 ring-emerald-200' },
  busy: { label: 'في مهمة', className: 'bg-amber-100 text-amber-700 ring-amber-200' },
  suspended: { label: 'موقوف', className: 'bg-red-100 text-red-700 ring-red-200' },
};

const initialFilters = { search: '', status: '', region: '', perPage: '10' };

const AssociationDelegatesPage = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(initialFilters);
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, lastPage: 1, total: 0, from: 0, to: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDelegates = useCallback(async (page = 1, activeFilters = filters) => {
    try {
      setLoading(true);
      setError('');
      const { data } = await api.get('/representatives', {
        params: {
          search: activeFilters.search.trim() || undefined,
          status: activeFilters.status || undefined,
          region: activeFilters.region || undefined,
          per_page: Number(activeFilters.perPage),
          page,
        },
      });

      setRows(data.data || []);
      setPagination({
        currentPage: data.current_page || 1,
        lastPage: data.last_page || 1,
        total: data.total || 0,
        from: data.from || 0,
        to: data.to || 0,
      });
    } catch (requestError) {
      setRows([]);
      setError(requestError.response?.data?.message || 'تعذر تحميل قائمة المناديب.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = window.setTimeout(() => loadDelegates(1), 300);
    return () => window.clearTimeout(timer);
  }, [loadDelegates]);

  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }));

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  const pageNumbers = Array.from(
    { length: Math.min(5, pagination.lastPage) },
    (_, index) => {
      const start = Math.max(1, Math.min(pagination.currentPage - 2, pagination.lastPage - 4));
      return start + index;
    },
  );

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-5 px-4 py-6 md:px-7" dir="rtl">
      <section className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] p-6 text-white shadow-xl shadow-blue-950/15 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-100">إدارة الفريق الميداني</p>
          <h1 className="mt-1 text-2xl font-black md:text-3xl">كل المناديب</h1>
          <p className="mt-2 text-sm text-white/70">ابحث وفلتر وتابع حالة جميع مناديب المؤسسة.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/associations/add-delegate')}
          className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 font-bold text-[#0b4f86] shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
        >
          <Plus size={19} />
          إضافة مندوب
        </button>
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2 text-[#0b4f86]">
          <Search size={19} />
          <h2 className="font-black">البحث والفلاتر</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="space-y-1.5 text-sm font-bold text-slate-700">
            <span className="block">البحث حسب الاسم أو الهوية أو التواصل</span>
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
              <input
                value={filters.search}
                onChange={(event) => updateFilter('search', event.target.value)}
                placeholder="اكتب كلمة البحث..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-10 text-sm outline-none transition focus:border-[#0875d1] focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </label>

          <label className="space-y-1.5 text-sm font-bold text-slate-700">
            <span className="block">فلترة حسب الحالة</span>
            <select value={filters.status} onChange={(event) => updateFilter('status', event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-[#0875d1] focus:ring-2 focus:ring-blue-100">
              <option value="">كل الحالات</option>
              {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>

          <label className="space-y-1.5 text-sm font-bold text-slate-700">
            <span className="block">فلترة حسب المنطقة</span>
            <select value={filters.region} onChange={(event) => updateFilter('region', event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-[#0875d1] focus:ring-2 focus:ring-blue-100">
              <option value="">كل المناطق</option>
              {gazaCityOptions.map((city) => <option key={city.value} value={city.label}>{city.label}</option>)}
            </select>
          </label>

          <div className="flex items-end gap-2">
            <label className="flex-1 space-y-1.5 text-sm font-bold text-slate-700">
              <span className="block">عدد الصفوف</span>
              <select value={filters.perPage} onChange={(event) => updateFilter('perPage', event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-[#0875d1]">
                <option value="10">10</option>
                <option value="15">15</option>
                <option value="25">25</option>
              </select>
            </label>
            <button type="button" onClick={resetFilters} className="flex h-[42px] items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-600 transition hover:border-[#0875d1] hover:bg-blue-50 hover:text-[#0875d1]">
              <RotateCcw size={17} />
              إعادة ضبط
            </button>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <UsersRound className="text-[#0875d1]" size={21} />
            <h2 className="font-black text-[#061f3d]">قائمة المناديب</h2>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#0875d1]">{pagination.total} مندوب</span>
        </div>

        {error && <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</div>}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-right text-sm">
            <thead className="bg-gradient-to-l from-[#061f3d] to-[#0b4f86] text-white">
              <tr>
                <th className="px-5 py-4">المندوب</th>
                <th className="px-4 py-4">رقم الهوية</th>
                <th className="px-4 py-4">بيانات التواصل</th>
                <th className="px-4 py-4">المنطقة</th>
                <th className="px-4 py-4">الحالة</th>
                <th className="px-4 py-4">تاريخ الانضمام</th>
                <th className="px-5 py-4 text-center">الإجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="7" className="py-16 text-center"><Loader2 className="mx-auto animate-spin text-[#0875d1]" size={34} /></td></tr>
              ) : rows.length ? rows.map((representative) => {
                const meta = statusMeta[representative.status] || statusMeta.available;
                return (
                  <tr key={representative.id} className="transition hover:bg-blue-50/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#0875d1] to-[#0aa06e] font-black text-white">
                          {representative.user?.avatar_url
                            ? <img src={representative.user.avatar_url} alt="" className="h-full w-full object-cover" />
                            : representative.user?.name?.charAt(0) || 'م'}
                        </span>
                        <div>
                          <p className="font-bold text-slate-800">{representative.user?.name || 'غير محدد'}</p>
                          <p className="text-xs text-slate-500">#{representative.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-slate-700">{representative.national_id || '-'}</td>
                    <td className="px-4 py-4">
                      <p className="text-slate-700">{representative.user?.phone || '-'}</p>
                      <p className="mt-1 text-xs text-slate-500">{representative.user?.email || '-'}</p>
                    </td>
                    <td className="px-4 py-4 text-slate-700">{representative.region || '-'}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ${meta.className}`}>{meta.label}</span>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{representative.created_at ? new Date(representative.created_at).toLocaleDateString('ar') : '-'}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-center">
                        <button type="button" onClick={() => navigate(`/associations/delegate/${representative.id}`)} className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-[#0875d1] transition hover:bg-[#0875d1] hover:text-white">
                          <Eye size={16} />
                          التفاصيل
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <UserRoundCheck className="mx-auto mb-3 text-slate-300" size={42} />
                    <p className="font-bold text-slate-500">لا توجد نتائج مطابقة للفلاتر</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
          <p className="text-xs text-slate-500">عرض {pagination.from || 0} - {pagination.to || 0} من {pagination.total}</p>
          <div className="flex items-center gap-1">
            <button type="button" disabled={pagination.currentPage <= 1 || loading} onClick={() => loadDelegates(pagination.currentPage - 1)} className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-blue-50 disabled:opacity-40"><ChevronRight size={17} /></button>
            {pageNumbers.map((page) => (
              <button type="button" key={page} onClick={() => loadDelegates(page)} className={`h-9 min-w-9 rounded-lg px-2 text-sm font-bold transition ${page === pagination.currentPage ? 'bg-[#0875d1] text-white shadow' : 'border border-slate-200 text-slate-600 hover:bg-blue-50'}`}>{page}</button>
            ))}
            <button type="button" disabled={pagination.currentPage >= pagination.lastPage || loading} onClick={() => loadDelegates(pagination.currentPage + 1)} className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-blue-50 disabled:opacity-40"><ChevronLeft size={17} /></button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AssociationDelegatesPage;