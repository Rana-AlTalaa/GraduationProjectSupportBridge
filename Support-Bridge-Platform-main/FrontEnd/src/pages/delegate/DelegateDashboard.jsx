import { useState } from 'react';
import {
  Settings, MapPin, ClipboardCheck,
  Clock, Filter, QrCode, ChevronLeft,
  LogOut,
} from 'lucide-react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logo from '../../assets/lego.png';
import {  useEffect } from 'react';
import api from '../../lib/api';
import NotificationBellButton from '../../components/NotificationBellButton';
import useAuthStore from '../../stores/useAuthStore';

const DelegateDashboard = () => {
  const navigate = useNavigate();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [idFilter, setIdFilter] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [familyFilter, setFamilyFilter] = useState('');
  const [representative, setRepresentative] = useState({ name: '', region: '', institution: '', map: null });
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [assistance, setAssistance] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [beneficiaryPage, setBeneficiaryPage] = useState(1);
  const [assistancePage, setAssistancePage] = useState(1);
  const [scanMessage, setScanMessage] = useState('');
  const [scanPicker, setScanPicker] = useState({ beneficiary: null, projects: [] });
  const pageSize = 5;

  const handleFilter = () => {
    let result = beneficiaries;
    if (idFilter.trim()) result = result.filter(b => b.idNumber.includes(idFilter.trim()));
    if (areaFilter) result = result.filter(b => b.area === areaFilter);
    if (familyFilter) {
      result = result.filter(b => {
        if (familyFilter === '1') return b.familyCount === 1;
        if (familyFilter === '2-4') return b.familyCount >= 2 && b.familyCount <= 4;
        if (familyFilter === '5+') return b.familyCount >= 5;
        return true;
      });
    }
    setFiltered(result);
    setBeneficiaryPage(1);
  };
const [stats, setStats] = useState(null);

useEffect(() => {
  const fetchStats = async () => {
    try {
      const response = await api.get('/dashboard/representative');
      setRepresentative(response.data.representative);
      setStats(response.data.stats);
      setBeneficiaries(response.data.beneficiaries);
      setFiltered(response.data.beneficiaries);
      setAssistance(response.data.assistance);
    } catch (error) {
      console.error(error);
    }
  };

  fetchStats();
}, []);
const beneficiaryTotalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
const assistanceTotalPages = Math.max(1, Math.ceil(assistance.length / pageSize));
const pagedBeneficiaries = filtered.slice((beneficiaryPage - 1) * pageSize, beneficiaryPage * pageSize);
const pagedAssistance = assistance.slice((assistancePage - 1) * pageSize, assistancePage * pageSize);

const renderPagination = (page, totalPages, setPage) => (
  <div className="p-2 bg-[#83ada7] flex justify-center gap-2 text-white text-xs">
    <button
      disabled={page === 1}
      onClick={() => setPage((current) => Math.max(1, current - 1))}
      className="cursor-pointer hover:opacity-70 disabled:opacity-40"
    >
      {'<'}
    </button>
    {Array.from({ length: totalPages }, (_, index) => index + 1).map((n) => (
      <button
        key={n}
        onClick={() => setPage(n)}
        className={`cursor-pointer hover:opacity-70 px-2 rounded ${page === n ? 'bg-white/25' : ''}`}
      >
        {n}
      </button>
    ))}
    <button
      disabled={page === totalPages}
      onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
      className="cursor-pointer hover:opacity-70 disabled:opacity-40"
    >
      {'>'}
    </button>
  </div>
);

const startScanForProject = (beneficiary, project) => {
  navigate('/delegate/scanner', {
    state: {
      projectId: project.id,
      projectLabel: project.label || project.name || project.code,
      beneficiaryId: beneficiary.id,
      beneficiaryName: beneficiary.name,
    },
  });
};

const closeScanPicker = () => {
  setScanPicker({ beneficiary: null, projects: [] });
};

const openBeneficiaryScanner = (beneficiary, event) => {
  event.stopPropagation();
  setScanMessage('');

  const projects = beneficiary.projects || [];

  if (projects.length === 0) {
    setScanMessage(`لا يوجد مشروع فعال مرتبط بالمستفيد ${beneficiary.name} للمسح الآن.`);
    return;
  }

  if (projects.length === 1) {
    startScanForProject(beneficiary, projects[0]);
    return;
  }

  setScanPicker({
    beneficiary,
    projects,
  });
};

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-right flex flex-col" dir="rtl">

      <header className="flex justify-between bg-[#005c4b] items-center px-4 py-3 md:px-8 md:py-4 lg:px-16 lg:py-4" dir="ltr">
        <div className="flex gap-3 md:gap-4 items-center text-[#f4f4f4]">
          <button onClick={() => navigate(-1)} className="hover:opacity-70 transition-opacity cursor-pointer">
            <ArrowLeft size={22} className="md:w-6 md:h-6 lg:w-7 lg:h-7" />
          </button>
          <NotificationBellButton
            onClick={() => navigate("/delegate/notifications")}
            className="bg-[#0c4a44] text-white p-3 rounded-lg hover:bg-[#083934] transition cursor-pointer"
            iconClassName="md:w-6 md:h-6 lg:w-7 lg:h-7"
          />
          <button onClick={() => navigate("/delegate/settings")} className="bg-[#0c4a44] text-white p-3 rounded-lg hover:bg-[#083934] transition cursor-pointer">
            <Settings size={22} className="md:w-6 md:h-6 lg:w-7 lg:h-7" />
          </button>
          <button
            onClick={() => {
              clearAuth();
              navigate('/login');
            }}
            className="bg-[#0c4a44] text-white p-3 rounded-lg hover:bg-[#083934] transition cursor-pointer"
            title="تسجيل خروج"
          >
            <LogOut size={22} className="md:w-6 md:h-6 lg:w-7 lg:h-7" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-base md:text-lg lg:text-xl font-bold text-[#f9f9f9]">الصفحة الرئيسية</span>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-black/5 md:h-12 md:w-12">
            <img src={logo} alt="Support Bridge Platform" className="h-full w-full object-contain" />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full p-8 flex-1">

        {/* Hero */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold mb-2">
            <span className="text-black">أهلاً بك، </span>
            <button
              type="button"
              onClick={() => navigate('/delegate/profile')}
              className="text-[#066457] cursor-pointer bg-transparent border-none p-0"
            >
              {representative.name}
            </button>
          </h1>
          <div className="flex items-center gap-1 text-gray-500">
            <MapPin size={18} />
            <span className="text-black">{representative.region}</span>
            <button
              type="button"
              onClick={() => navigate('/delegate/institution')}
              className="text-2xl font-normal text-[#066457] mr-2 cursor-pointer bg-transparent border-none p-0"
            >
              {representative.institution}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

  
  <div className="bg-gradient-to-br from-[#96bdb8] to-[#6d9b95] p-6 rounded-2xl text-white shadow-sm flex flex-col justify-between">
    <h3 className="text-xl opacity-90">إجمالي المستفيدين</h3>

    <div className="mt-4">
      <span className="text-4xl font-bold">
        {stats?.totalBeneficiaries ?? 0}
      </span>

      <div className="text-orange-400 mt-2 text-sm flex items-center gap-1">
        <span>↗</span>
        هذا الشهر +{stats?.monthlyGrowth ?? 0}%
      </div>
    </div>
  </div>

  
  <div className="bg-[#066457] p-6 rounded-2xl text-white shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <h3 className="text-xl opacity-90">مساعدات مسلمة</h3>
      <ClipboardCheck size={24} />
    </div>

    <span className="text-4xl font-bold">
      {stats?.completedAid ?? 0}
    </span>

    <div className="mt-6 h-2 bg-white/20 rounded-full overflow-hidden">
      <div
        className="bg-orange-500 h-full transition-all duration-500"
        style={{
          width: `${stats?.completedPercentage ?? 0}%`,
        }}
      ></div>
    </div>
  </div>

  
  <div className="bg-[#066457] p-6 rounded-2xl text-white shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <h3 className="text-xl opacity-90">مساعدات معلقة</h3>
      <Clock size={24} />
    </div>

    <span className="text-4xl font-bold">
      {stats?.pendingAid ?? 0}
    </span>

    <p className="text-xs text-[#96bdb8] mt-4">
      تحتاج متابعة فورية
    </p>
  </div>
</div>

        {/* Filter Row */}
        <div className="bg-[#066457] rounded-2xl p-4 flex items-center gap-4 mb-8">
          <div className="flex-1 flex flex-col gap-1">
            <label className="text-white text-xs text-right">فلترة حسب رقم الهوية</label>
            <input
              type="number"
              value={idFilter}
              onChange={(e) => setIdFilter(e.target.value)}
              className="bg-[#066457] border border-white/30 rounded-lg py-2 px-3 text-white text-sm focus:outline-none focus:border-white placeholder-white/50 text-right"
            />
          </div>
          <div className="flex-1 flex flex-col gap-1">
            <label className="text-white text-xs text-right">فلترة حسب المنطقة الجغرافية</label>
            <div className="relative">
              <select
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
                className="w-full bg-[#066457] border border-white/30 rounded-lg py-2 px-3 text-white text-sm focus:outline-none focus:border-white appearance-none text-right"
              >
                <option value="">الكل</option>
                {[...new Set(beneficiaries.map((beneficiary) => beneficiary.area).filter(Boolean))].map((area) => (
                  <option key={area} value={area}>{area}</option>
                ))}
                   
              </select>
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white pointer-events-none">▾</span>
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-1">
            <label className="text-white text-xs text-right">فلترة حسب عدد أفراد الأسرة</label>
            <div className="relative">
              <select
                value={familyFilter}
                onChange={(e) => setFamilyFilter(e.target.value)}
                className="w-full bg-[#066457] border border-white/30 rounded-lg py-2 px-3 text-white text-sm focus:outline-none focus:border-white appearance-none text-right"
              >
                <option value="">الكل</option>
                <option value="1">1</option>
                <option value="2-4">2-4</option>
                <option value="5+">5+</option>
              </select>
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white pointer-events-none">▾</span>
            </div>
          </div>
          <div className="flex flex-col justify-end pt-5">
            <button
              onClick={handleFilter}
              className="bg-white text-[#066457] px-5 py-2 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <Filter size={16} />
              <span>تطبيق الفلتر</span>
            </button>
          </div>
        </div>

        {/* Beneficiary Table */}
        <section className="bg-slate-200 rounded-2xl p-1 mb-8">
          <div className="bg-white rounded-2xl overflow-hidden">
            <div className="p-4 bg-slate-200 text-[#066457] font-bold text-right">قائمة المستفيدين</div>
            {scanMessage && (
              <div className="mx-4 mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
                {scanMessage}
              </div>
            )}
            <table className="w-full text-right">
              <thead className="bg-[#83ada7] text-white">
                <tr>
                  <th className="p-4 font-medium">المستفيد</th>
                  <th className="p-4 font-medium">رقم الهوية</th>
                  <th className="p-4 font-medium">أفراد الأسرة</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pagedBeneficiaries.length > 0 ? pagedBeneficiaries.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => navigate(`/delegate/beneficiary-profile/${b.id}`)}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <td className="p-4">
                      <div className="flex flex-col items-end gap-1">
                        <span className="font-bold text-gray-700">{b.name}</span>
                        {b.received && (
                          <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                            مستلم
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 font-mono">{b.idNumber}</td>
                    <td className="p-4">{b.familyCount}</td>
                    <td className="p-4 flex gap-4 justify-end items-center">
                      <button
                        type="button"
                        onClick={(event) => openBeneficiaryScanner(b, event)}
                        className="rounded-full p-2 text-[#066457] hover:bg-[#066457]/10"
                        title={`مسح باركود ${b.name}`}
                      >
                        <QrCode size={20} />
                      </button>
                      <ChevronLeft size={20} className="text-[#066457]" />
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-gray-400">لا توجد نتائج</td>
                  </tr>
                )}
              </tbody>
            </table>
            {renderPagination(beneficiaryPage, beneficiaryTotalPages, setBeneficiaryPage)}
          </div>
        </section>

        {scanPicker.beneficiary && (
          <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center px-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
              <div className="text-right">
                <h2 className="text-xl font-bold text-[#066457]">
                  اختر المشروع لمسح باركود {scanPicker.beneficiary.name}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  المستفيد مرتبط بأكثر من مشروع فعال عند هذا المندوب.
                </p>
              </div>

              <div className="space-y-3">
                {scanPicker.projects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      startScanForProject(scanPicker.beneficiary, project);
                      closeScanPicker();
                    }}
                    className="w-full rounded-xl border border-[#066457]/20 px-4 py-3 text-right hover:bg-[#066457]/5"
                  >
                    <span className="block font-bold text-[#066457]">
                      {project.name || project.code}
                    </span>
                    <span className="block mt-1 text-sm text-gray-500">
                      {project.label || project.code}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={closeScanPicker}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-50"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Assistance Table */}
        <section className="bg-slate-200 rounded-2xl p-1 mb-8">
          <div className="bg-white rounded-2xl overflow-hidden">
            <div className="p-4 bg-slate-200 text-[#066457] font-bold text-right">قائمة المساعدات</div>
            <table className="w-full text-right text-sm">
              <thead className="bg-[#83ada7] text-white">
                <tr>
                  <th className="p-4 font-medium">الجهة المانحة</th>
                  <th className="p-4 font-medium text-center">كود المساعدة</th>
                  <th className="p-4 font-medium text-center">تاريخ التسليم</th>
                  <th className="p-4 font-medium text-center">تقرير المستفيدين</th>
                  <th className="p-4 font-medium text-center">الحالة</th>
                  <th className="p-4 font-medium text-center">إصدار تقرير</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pagedAssistance.map((a) => (
                  <tr key={a.id}>
                    <td className="p-4">{a.provider}</td>
                    <td className="p-4 text-center font-mono text-gray-400">{a.code}</td>
                    <td className="p-4 text-center font-mono">{a.date}</td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => navigate('/delegate/scanner', {
                          state: { projectId: a.id, projectLabel: `${a.provider || ''} - ${a.code || ''}` },
                        })}
                        className="bg-[#2fb29e] text-white px-3 py-1 rounded-md text-xs flex items-center gap-1 mx-auto cursor-pointer"
                      >
                        <QrCode size={12} />
                        مسح QR
                      </button>
                    </td>
                    <td className={`p-4 text-center font-bold ${a.statusColor}`}>{a.status}</td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => navigate('/delegate/report', { state: { assistance: a, projectId: a.id } })}
                        className="bg-[#2fb29e] text-white px-3 py-1 rounded-md text-xs cursor-pointer"
                      >
                        إصدار تقرير
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {renderPagination(assistancePage, assistanceTotalPages, setAssistancePage)}
          </div>
        </section>

        {/* Map Section */}
        <section className="bg-slate-200 p-1 rounded-2xl">
          <div className="bg-white p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xl font-bold text-gray-800">تغطية المنطقة</h3>
              <div className="p-2 bg-gray-100 rounded-lg"><MapPin size={24} /></div>
            </div>
            <p className="text-gray-500 mb-4 text-right">
              {representative.map?.label || representative.region || 'منطقة التغطية'}
            </p>
            <div className="w-full h-64 rounded-xl overflow-hidden border">
              <iframe
                title="map"
                src={representative.map?.url || 'https://www.openstreetmap.org/export/embed.html?bbox=-180,-85,180,85&layer=mapnik'}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
              />
            </div>
          </div>
        </section>

      </main>

      <footer className="bg-[#005c4b] text-white py-3 md:py-4 text-center text-xs md:text-sm mt-auto">
        بياناتك مشفرة ومحمية بالكامل. نحن نلتزم بأعلى مراحل معايير الخصوصية
      </footer>
    </div>
  );
};

export default DelegateDashboard;
