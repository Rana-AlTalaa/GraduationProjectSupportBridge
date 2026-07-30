import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  BarChart3,
  FileText,
  Download,
  Eye,
  Edit3,
  Trash2,
  UserPlus,
  CheckCircle2,
} from 'lucide-react';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';


import { useNavigate } from 'react-router-dom';

import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminTopNav from '../../components/admin/AdminTopNav';
import AdminActionModal from '../../components/admin/AdminActionModal';
import api from '../../lib/api';
import { exportArabicTableToPdf } from '../../lib/exportArabicPdf';
import GazaLocationSelect from '../../components/common/GazaLocationSelect';

const defaultDashboardData = {
  totalDelegates: 0,
  growthRate: 0,
  averageResponseTime: 0,
  responseImprovement: 0,
  organizationsFollowUp: [],
  chartData: [],
  performers: [],
};

const GAZA_MAP_CENTER = [31.416, 34.366];
const GAZA_REGION_COORDINATES = [
  { coordinates: [31.5017, 34.4668], aliases: ['gaza', 'غزة', 'مدينة غزة'] },
  { coordinates: [31.55, 34.5], aliases: ['north_gaza', 'شمال غزة', 'شمال القطاع', 'جباليا', 'بيت لاهيا', 'بيت حانون'] },
  { coordinates: [31.418, 34.35], aliases: ['middle_area', 'الوسطى', 'المنطقة الوسطى', 'دير البلح', 'النصيرات', 'البريج', 'المغازي', 'الزوايدة'] },
  { coordinates: [31.3462, 34.3063], aliases: ['khan_younis', 'خان يونس', 'خانيونس', 'بني سهيلا', 'عبسان', 'القرارة', 'خزاعة'] },
  { coordinates: [31.2969, 34.2435], aliases: ['rafah', 'رفح'] },
];

const coordinatesForRegion = (regionName = '') => {
  const normalizedName = String(regionName).trim().toLowerCase();
  return GAZA_REGION_COORDINATES.find(({ aliases }) =>
    aliases.some((alias) => normalizedName.includes(alias.toLowerCase()))
  )?.coordinates;
};

const AdminDelegates = () => {
  const navigate = useNavigate();

  const [permissions, setPermissions] = useState([]);
  const [dashboardData, setDashboardData] = useState(defaultDashboardData);
  const [institutions, setInstitutions] = useState([]);
  const [modal, setModal] = useState({ type: null, row: null });
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    national_id: '',
    institution_id: '',
    region: '',
    status: 'available',
    user_status: 'active',
  });

  const fetchDelegates = () => {
    Promise.all([
      api.get('/admin/representatives'),
      api.get('/admin/permissions/delegates'),
      api.get('/institutions', { params: { per_page: 100 } }),
    ])
      .then(([response, permissionsResponse, institutionsResponse]) => {
        setDashboardData(response.data);
        setPermissions(permissionsResponse.data.permissions);
        setInstitutions(institutionsResponse.data.data || []);
      })
      .catch((error) => console.error(error));
  };

  useEffect(() => {
    fetchDelegates();
  }, []);

  const [currentPerformerPage, setCurrentPerformerPage] =
    useState(1);

  const performersPerPage = 2;

  // =========================
  // EXPORT EXCEL
  // =========================

  const exportExcel = async () => {
    const XLSX = await import('xlsx');
    const excelData =
      dashboardData.performers.map((item) => ({
        الاسم: item.name,
        المنطقة: item.area,
        عدد_الزيارات: item.score,
        الترتيب: item.rank,
      }));

    const worksheet =
      XLSX.utils.json_to_sheet(excelData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Delegates'
    );

    XLSX.writeFile(
      workbook,
      'delegates-report.xlsx'
    );
  };

  // =========================
  // EXPORT PDF
  // =========================

  const exportPDF = async () => {
    await exportArabicTableToPdf({
      title: 'تقرير المناديب',
      fileName: 'تقرير-المناديب.pdf',
      rows: dashboardData.performers,
      columns: [
        { label: 'الترتيب', value: 'rank' },
        { label: 'اسم المندوب', value: 'name' },
        { label: 'المنطقة', value: 'area' },
        { label: 'عدد الزيارات', value: 'score' },
      ],
    });
  };

  // =========================
  // SAVE PERMISSIONS
  // =========================

  const handlePermissionChange = async (id) => {
    const currentPermission = permissions.find((permission) => permission.id === id);
    if (!currentPermission) return;

    const nextEnabled = !currentPermission.enabled;

    setPermissions((current) =>
      current.map((item) =>
        item.id === id ? { ...item, enabled: nextEnabled } : item
      )
    );

    try {
      const response = await api.patch(`/admin/permissions/delegates/${id}`, {
        enabled: nextEnabled,
      });
      setPermissions(response.data.permissions);
    } catch {
      setPermissions((current) =>
        current.map((item) =>
          item.id === id ? { ...item, enabled: currentPermission.enabled } : item
        )
      );
    }
  };

  const closeModal = () => {
    setModal({ type: null, row: null });
    setSaving(false);
  };

  const openCreateModal = () => {
    setForm({
      name: '',
      email: '',
      phone: '',
      national_id: '',
      institution_id: institutions[0]?.id || '',
      region: '',
      status: 'available',
      user_status: 'active',
    });
    setModal({ type: 'form', row: null });
  };

  const openEditModal = async (row) => {
    const response = await api.get(`/representatives/${row.id}`);
    const item = response.data;

    setForm({
      name: item.user?.name || '',
      email: item.user?.email || '',
      phone: item.user?.phone || '',
      national_id: item.national_id || '',
      institution_id: item.institution_id || '',
      region: item.region || '',
      status: item.status || 'available',
      user_status: item.user?.status || 'active',
    });
    setModal({ type: 'form', row });
  };

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const saveDelegate = async () => {
    setSaving(true);
    const payload = { ...form };

    try {
      if (modal.row) {
        await api.put(`/representatives/${modal.row.id}`, payload);
      } else {
        await api.post('/representatives', payload);
      }
      fetchDelegates();
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  const deleteDelegate = async () => {
    setSaving(true);
    try {
      await api.delete(`/representatives/${modal.row.id}`);
      fetchDelegates();
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="flex h-screen bg-[#f5f8fc] font-sans"
      dir="rtl"
    >
      <AdminSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">

        <AdminTopNav />

        <main className="flex-1 space-y-5 overflow-y-auto p-3 sm:p-5 md:p-6">

          <div className="flex justify-end">
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-[#0b4f86] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#061f3d]"
            >
              <UserPlus size={16} />
              إضافة مندوب
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-6">

            {/* MAP */}
            <div
              className="ui-card relative min-h-[280px] overflow-hidden xl:col-span-9"
              style={{ minHeight: '300px' }}
            >

              <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">

                <div className="bg-white/90 backdrop-blur p-2 rounded-lg text-[10px] flex items-center gap-2 shadow-sm">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  أعلى منطقة: {dashboardData.chartData[0]?.name || '-'}
                </div>

                <div className="bg-white/90 backdrop-blur p-2 rounded-lg text-[10px] flex items-center gap-2 shadow-sm">
                  <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                  منطقة متابعة: {dashboardData.chartData[1]?.name || '-'}
                </div>

              </div>


              <MapContainer
                center={GAZA_MAP_CENTER}
                zoom={10}
                style={{
                  width: '100%',
                  height: '100%',
                  minHeight: '300px',
                }}
                zoomControl={false}
                scrollWheelZoom={false}
              >

                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {dashboardData.chartData.map((region) => {
                  const coordinates = coordinatesForRegion(region.name);
                  if (!coordinates) return null;

                  return (
                    <CircleMarker
                      key={region.name}
                      center={coordinates}
                      radius={Math.min(18, 7 + Number(region.value || 0) * 1.5)}
                      pathOptions={{
                        color: '#ffffff',
                        weight: 2,
                        fillColor: '#0088A5',
                        fillOpacity: 0.9,
                      }}
                    >
                      <Popup>
                        <div dir="rtl" className="min-w-28 text-right">
                          <strong>{region.name}</strong>
                          <div>عدد المندوبين: {region.value || 0}</div>
                        </div>
                      </Popup>
                    </CircleMarker>
                  );
                })}

              </MapContainer>

            </div>

            {/* LEFT CARDS */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-3 xl:block xl:space-y-4">

              <div className="bg-[#0b4f86] text-white p-5 rounded-2xl shadow-sm">

                <div className="text-xs opacity-80 mb-2 text-right">
                  إجمالي المناديب
                </div>

                <div className="text-3xl font-bold mb-1 text-right">
                  {dashboardData.totalDelegates}
                </div>

                <div className="text-[10px] flex items-center gap-1 ml-auto text-[#21D35C]">

                  <ArrowUpRight
                    size={12}
                    className="text-[#21D35C]"
                  />

                  <span>
                    {dashboardData.growthRate}% عن الشهر الماضي
                  </span>

                </div>

              </div>

              <div className="bg-[#061f3d] text-white p-5 rounded-2xl shadow-sm text-right">

                <div className="text-xs opacity-80 mb-2">
                  زمن الاستجابة المتوسط
                </div>

                <div className="text-3xl font-bold mb-1 text-right text-[#EAF126]">

                  {dashboardData.averageResponseTime}

                  <span className="text-lg text-[#EAF126]">
                    {' '}
                    دقيقة
                  </span>

                </div>

                <div className="text-[10px] flex flex-col items-end opacity-90 gap-1">

                  <div className="flex items-center gap-1 ml-auto">

                    <Clock
                      size={12}
                      className="text-white"
                    />

                    <span>
                      تحسن بنسبة{' '}
                      {dashboardData.responseImprovement}%
                    </span>

                  </div>

                </div>

              </div>

              
              <div
                className="rounded-2xl bg-gradient-to-l from-[#0088A5] to-[#03947C] p-4 text-white shadow-sm"
              >

                <div className="mb-4 flex flex-row-reverse items-center justify-end gap-2 text-white">

                  <span className="text-xs font-bold">
                    متابعة المؤسسات للمندوب
                  </span>

                  <BarChart3 size={16} />

                </div>

                <div className="space-y-3">

                  {dashboardData.organizationsFollowUp.map(
                    (item, i) => (
                      <div key={i}>

                        <div className="flex justify-between text-[10px] mb-1">

                          <span>{item.name}</span>

                          <span>{item.val}%</span>

                        </div>

                        <div className="h-1.5 w-full rounded-full bg-white/25">

                          <div
                            className="h-1.5 rounded-full bg-white"
                            style={{
                              width: `${item.val}%`,
                            }}
                          />

                        </div>

                      </div>
                    )
                  )}

                </div>

              </div>

            </div>

            {/* PERFORMERS */}
            <div
              className="relative col-span-5 rounded-3xl bg-gradient-to-l from-[#0088A5] to-[#03947C] p-6 text-white"
            >

              <div className="flex justify-between items-center mb-6">

                <h3 className="text-lg font-bold text-white">
                  أداء المناديب المميزين
                </h3>

                <button className="text-[10px] font-bold text-white underline">
                  عرض الكل
                </button>

              </div>

              <div className="space-y-3">

                {dashboardData.performers
                  .slice(
                    (currentPerformerPage - 1) *
                      performersPerPage,
                    currentPerformerPage *
                      performersPerPage
                  )
                  .map((item) => (

                    <div
                      key={item.rank}
                      onClick={() =>
                        navigate(
                          `/admin/delegates/${item.id}`
                        )
                      }
                      className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer transition hover:scale-[1.01] ${
                        item.rank === 1
                          ? 'bg-[#0b4f86]'
                          : 'bg-white'
                      }`}
                    >

                      <div className="flex items-center gap-3">

                        <div className="relative">

                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                              item.rank === 1
                                ? 'bg-blue-300 text-[#0b4f86]'
                                : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            {item.avatar_url ? (
                              <img
                                src={item.avatar_url}
                                alt={item.name}
                                className="h-full w-full rounded-full object-cover"
                              />
                            ) : (
                              item.name.charAt(0)
                            )}
                          </div>

                          <div
                            className={`absolute -top-1 -left-1 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white ${
                              item.rank === 1
                                ? 'bg-amber-400'
                                : item.rank === 2
                                ? 'bg-gray-400'
                                : 'bg-orange-700'
                            }`}
                          >
                            {item.rank}
                          </div>

                        </div>

                        <div className="text-right">

                          <p
                            className={`text-sm font-bold ${
                              item.rank === 1
                                ? 'text-white'
                                : 'text-blue-900'
                            }`}
                          >
                            {item.name}
                          </p>

                          <p
                            className={`text-[9px] ${
                              item.rank === 1
                                ? 'text-white/70'
                                : 'text-gray-500'
                            }`}
                          >
                            {item.area}
                          </p>

                        </div>

                      </div>

                      <div className="text-left">

                        <p
                          className={`text-base font-bold ${
                            item.rank === 1
                              ? 'text-white'
                              : 'text-blue-800'
                          }`}
                        >
                          {item.score}
                        </p>

                        <p
                          className={`text-[10px] ${
                            item.rank === 1
                              ? 'text-white/70'
                              : 'text-gray-400'
                          }`}
                        >
                          زيارة ناجحة
                        </p>

                      </div>

                      <div
                        className="flex items-center gap-2"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <Eye
                          size={16}
                          className={item.rank === 1 ? 'text-white cursor-pointer' : 'text-gray-500 cursor-pointer'}
                          onClick={() => navigate(`/admin/delegates/${item.id}`)}
                        />
                        <Edit3
                          size={16}
                          className={item.rank === 1 ? 'text-white cursor-pointer' : 'text-blue-600 cursor-pointer'}
                          onClick={() => openEditModal(item)}
                        />
                        <Trash2
                          size={16}
                          className="text-red-500 cursor-pointer"
                          onClick={() => setModal({ type: 'delete', row: item })}
                        />
                      </div>

                    </div>
                  ))}

              </div>

              {/* PAGINATION */}
              <div className="flex items-center gap-2 mt-6 justify-end">

                <button
                  onClick={() =>
                    setCurrentPerformerPage((prev) =>
                      prev > 1 ? prev - 1 : prev
                    )
                  }
                  className="rounded-lg border border-white/60 bg-white px-3 py-1.5 text-sm font-bold text-[#0b4f86] shadow-sm transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  السابق
                </button>

                {[
                  ...Array(
                    Math.ceil(
                      dashboardData.performers.length /
                        performersPerPage
                    )
                  ),
                ].map((_, index) => (
                  <button
                    key={index}
                    onClick={() =>
                      setCurrentPerformerPage(
                        index + 1
                      )
                    }
                    className={`px-3 py-1 rounded transition text-sm ${
                      currentPerformerPage ===
                      index + 1
                        ? 'bg-[#0b4f86] text-white'
                        : 'border border-white/60 bg-white text-[#0b4f86] hover:bg-blue-50'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}

                <button
                  onClick={() =>
                    setCurrentPerformerPage((prev) =>
                      prev <
                      Math.ceil(
                        dashboardData.performers
                          .length /
                          performersPerPage
                      )
                        ? prev + 1
                        : prev
                    )
                  }
                  className="rounded-lg border border-white/60 bg-white px-3 py-1.5 text-sm font-bold text-[#0b4f86] shadow-sm transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  التالي
                </button>

              </div>

            </div>

            {/* CHART */}
            <div className="col-span-7 bg-white p-6 rounded-3xl shadow-sm">

              <div className="flex justify-between items-center mb-6">

                <h3 className="font-bold text-blue-900">
                  كثافة المناديب بالمناطق
                </h3>

              </div>

              <div className="h-64 w-full min-w-0">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <AreaChart
                    data={dashboardData.chartData}
                  >

                    <XAxis dataKey="name" />

                    <YAxis />

                    <Tooltip />

                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#0d9488"
                      fill="#0d9488"
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>

              {/* EXPORT */}
              <div className="mt-4" dir="rtl">

                <div className="flex items-center gap-2 justify-end">

                  <span className="text-xs font-bold text-[#0b4f86]">
                    تصدير التقارير:
                  </span>

                  <button
                    onClick={exportExcel}
                    className="flex items-center gap-1 bg-[#0b4f86] text-white px-3 py-1.5 rounded-lg text-xs"
                  >
                    <Download size={14} />
                    Excel
                  </button>

                  <button
                    onClick={exportPDF}
                    className="flex items-center gap-1 bg-[#0b4f86] text-white px-3 py-1.5 rounded-lg text-xs"
                  >
                    <FileText size={14} />
                    PDF
                  </button>

                </div>

              </div>

            </div>

            {/* PERMISSIONS */}
            <div className="col-span-12">

              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

                <div className="bg-[#0b4f86] text-white p-4 font-bold">
                  الصلاحيات للمناديب
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">

                  {permissions.map((permission) => (
                    <div
                      key={permission.id}
                      onClick={() =>
                        handlePermissionChange(
                          permission.id
                        )
                      }
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${
                        permission.enabled
                          ? 'bg-[#eaf4fd] border-[#0875d1]'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >

                      <div className="flex items-center gap-3">

                        <div
                          className={`w-6 h-6 rounded-md flex items-center justify-center border transition ${
                            permission.enabled
                              ? 'bg-[#0875d1] border-[#0875d1] text-white'
                              : 'bg-white border-gray-300'
                          }`}
                        >
                          {permission.enabled && (
                            <CheckCircle2 size={16} />
                          )}
                        </div>

                        <span className="font-medium text-sm">
                          {permission.label}
                        </span>

                      </div>

                      <span
                        className={`text-xs font-bold ${
                          permission.enabled
                            ? 'text-emerald-600'
                            : 'text-gray-400'
                        }`}
                      >
                        {permission.enabled
                          ? 'مفعلة'
                          : 'غير مفعلة'}
                      </span>

                    </div>
                  ))}

                </div>

              </div>

            </div>

          </div>

        </main>

        <footer className="bg-[#0b4f86] text-white py-2 text-center text-sm">
          بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى مراحل معايير الخصوصية
        </footer>

        <AdminActionModal
          open={modal.type === 'form'}
          title={modal.row ? 'تعديل مندوب' : 'إضافة مندوب'}
          confirmLabel={modal.row ? 'حفظ التعديلات' : 'إضافة'}
          loading={saving}
          onConfirm={saveDelegate}
          onClose={closeModal}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              ['name', 'اسم المندوب', 'text'],
              ['email', 'البريد الإلكتروني', 'email'],
              ['phone', 'رقم الجوال', 'text'],
              ['national_id', 'رقم الهوية', 'text'],
              ['region', 'المنطقة', 'text'],
            ].map(([field, label, type]) => (
              <label key={field} className="text-sm font-bold text-gray-700">
                {label}
                {field === 'region' ? (
                  <GazaLocationSelect
                    value={form[field]}
                    onChange={(e) => updateForm(field, e.target.value)}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 font-normal"
                  />
                ) : (
                  <input
                    type={type}
                    value={form[field]}
                    onChange={(e) => updateForm(field, e.target.value)}
                    inputMode={field === 'national_id' ? 'numeric' : undefined}
                    maxLength={field === 'national_id' ? 9 : undefined}
                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                  />
                )}
              </label>
            ))}

            <label className="text-sm font-bold text-gray-700">
              المؤسسة
              <select
                value={form.institution_id}
                onChange={(e) => updateForm('institution_id', e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
              >
                <option value="">اختر المؤسسة</option>
                {institutions.map((institution) => (
                  <option key={institution.id} value={institution.id}>
                    {institution.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-bold text-gray-700">
              حالة المندوب
              <select
                value={form.status}
                onChange={(e) => updateForm('status', e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
              >
                <option value="available">متاح</option>
                <option value="busy">مشغول</option>
                <option value="suspended">موقوف</option>
              </select>
            </label>
          </div>
        </AdminActionModal>

        <AdminActionModal
          open={modal.type === 'delete'}
          title="حذف مندوب"
          description={`هل تريد حذف ${modal.row?.name || 'هذا المندوب'}؟ سيتم حذف حساب الدخول المرتبط به.`}
          confirmLabel="حذف"
          confirmTone="danger"
          loading={saving}
          onConfirm={deleteDelegate}
          onClose={closeModal}
        />

      </div>

    </div>
  );
};

export default AdminDelegates;
