import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Baby,
  PersonStanding,
  UserPlus,
  Eye,
  Edit3,
  Trash2,
  Plus,
  FileText,
  FileSpreadsheet,
  Filter,
  CheckCircle,
  XCircle,
} from 'lucide-react';


import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminTopNav from '../../components/admin/AdminTopNav';
import AdminStatCard from '../../components/admin/AdminStatCard';
import AdminActionModal from '../../components/admin/AdminActionModal';
import api from '../../lib/api';
import { requestActionVisibility } from '../../lib/adminRequestStatus';
import GazaLocationSelect from '../../components/common/GazaLocationSelect';
import { exportArabicTableToPdf } from '../../lib/exportArabicPdf';

const permissionsData = [
  { id: 1, label: 'تعديل البيانات', enabled: true },
  { id: 2, label: 'حذف طلب', enabled: true },
  { id: 3, label: 'تذكير كلمة مرور', enabled: true },
  { id: 4, label: 'التواصل مع المندوب', enabled: false },
  { id: 5, label: 'التواصل مع المؤسسة', enabled: false },
  { id: 6, label: 'إنشاء طلب إضافة', enabled: true },
  { id: 7, label: 'مراجعة الطلب', enabled: true },
  { id: 8, label: 'إنشاء qr code', enabled: false },
  { id: 9, label: 'تصدير تقرير', enabled: false },
  { id: 10, label: 'مشاهدة تقرير الاستلام', enabled: false },
];

const AdminBeneficiaries = () => {
  const navigate = useNavigate();

  const [showFilter, setShowFilter] = useState(false);

  const [filters, setFilters] = useState({
    region: 'الكل',
    status: 'الكل',
    family: 'الكل',
  });

  const [permissions, setPermissions] =
    useState(permissionsData);
  const [beneficiariesData, setBeneficiariesData] = useState([]);
  const [stats, setStats] = useState({
    join_requests: 0,
    widows: 0,
    orphans: 0,
    special_needs: 0,
  });
  const [modal, setModal] = useState({ type: null, row: null, status: null });
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    national_id: '',
    phone: '',
    date_of_birth: '',
    gender: 'female',
    family_size: 1,
    address: '',
    geographic_location: '',
    humanitarian_condition: 'displaced_household',
    status: 'submitted',
  });
  const [saving, setSaving] = useState(false);

  const fetchBeneficiaries = () => {
    Promise.all([
      api.get('/admin/beneficiaries'),
      api.get('/admin/permissions/beneficiaries'),
    ])
      .then(([response, permissionsResponse]) => {
        setBeneficiariesData(response.data.data);
        setStats(response.data.stats);
        setPermissions(permissionsResponse.data.permissions);
      })
      .catch((error) => console.error(error));
  };

  useEffect(() => {
    fetchBeneficiaries();
  }, []);

  // ================= PAGINATION =================

  const [currentPage, setCurrentPage] = useState(1);

  const rowsPerPage = 5;

  // ================= FILTER =================

  const filteredRows = useMemo(() => {
    return beneficiariesData.filter((row) => {
      const matchRegion =
        filters.region === 'الكل' ||
        row.region === filters.region;

      const matchStatus =
        filters.status === 'الكل' ||
        row.status === filters.status;

      let matchFamily = true;

      if (filters.family === '1-3') {
        matchFamily =
          row.family >= 1 && row.family <= 3;
      }

      if (filters.family === '4-6') {
        matchFamily =
          row.family >= 4 && row.family <= 6;
      }

      if (filters.family === '7+') {
        matchFamily = row.family >= 7;
      }

      return (
        matchRegion &&
        matchStatus &&
        matchFamily
      );
    });
  }, [filters, beneficiariesData]);

  const regionOptions = useMemo(() => (
    [...new Set(beneficiariesData.map((row) => row.region).filter(Boolean))]
  ), [beneficiariesData]);

  // ================= PAGINATION =================

  const totalPages = Math.ceil(
    filteredRows.length / rowsPerPage
  );

  const paginatedRows = filteredRows.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // ================= EXPORT EXCEL =================

  const handleExportExcel = async () => {
    const XLSX = await import('xlsx');
    const excelData = filteredRows.map((row) => ({
      'اسم المستفيد': row.name,
      'عدد أفراد الأسرة': row.family,
      المنطقة: row.region,
      الحالة: row.status,
    }));

    const worksheet =
      XLSX.utils.json_to_sheet(excelData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Beneficiaries'
    );

    XLSX.writeFile(
      workbook,
      'beneficiaries.xlsx'
    );
  };

  // ================= EXPORT PDF =================

  const handleExportPDF = async () => {
    await exportArabicTableToPdf({
      title: 'تقرير المستفيدين',
      fileName: 'تقرير-المستفيدين.pdf',
      rows: filteredRows,
      columns: [
        { label: 'اسم المستفيد', value: 'name' },
        { label: 'عدد أفراد الأسرة', value: 'family' },
        { label: 'المنطقة', value: 'region' },
        { label: 'الحالة', value: 'status' },
      ],
    });
  };

  // ================= TOGGLE PERMISSIONS =================

  const togglePermission = async (id) => {
    const currentPermission = permissions.find((permission) => permission.id === id);
    if (!currentPermission) return;

    const nextEnabled = !currentPermission.enabled;

    setPermissions((current) =>
      current.map((permission) =>
        permission.id === id
          ? { ...permission, enabled: nextEnabled }
          : permission
      )
    );

    try {
      const response = await api.patch(`/admin/permissions/beneficiaries/${id}`, {
        enabled: nextEnabled,
      });
      setPermissions(response.data.permissions);
    } catch {
      setPermissions((current) =>
        current.map((permission) =>
          permission.id === id
            ? { ...permission, enabled: currentPermission.enabled }
            : permission
        )
      );
    }
  };

  const closeModal = () => {
    setModal({ type: null, row: null, status: null });
    setSaving(false);
  };

  const openCreateModal = () => {
    setForm({
      full_name: '',
      email: '',
      national_id: '',
      phone: '',
      date_of_birth: '',
      gender: 'female',
      family_size: 1,
      address: '',
      geographic_location: '',
      humanitarian_condition: 'displaced_household',
      status: 'submitted',
    });
    setModal({ type: 'form', row: null, status: null });
  };

  const openEditModal = async (row) => {
    const response = await api.get(`/beneficiaries/${row.id}`);
    const item = response.data;

    setForm({
      full_name: item.full_name || '',
      email: item.user?.email || '',
      national_id: item.national_id || '',
      phone: item.phone || '',
      date_of_birth: item.date_of_birth ? String(item.date_of_birth).slice(0, 10) : '',
      gender: item.gender || 'female',
      family_size: item.family_size || 1,
      address: item.address || '',
      geographic_location: item.geographic_location || '',
      humanitarian_condition: item.humanitarian_condition || 'displaced_household',
      status: item.status || 'submitted',
    });
    setModal({ type: 'form', row, status: null });
  };

  const saveBeneficiary = async () => {
    setSaving(true);
    const payload = {
      ...form,
      family_size: Number(form.family_size),
    };


    try {
      if (modal.row) {
        await api.put(`/beneficiaries/${modal.row.id}`, payload);
      } else {
        await api.post('/beneficiaries', payload);
      }
      fetchBeneficiaries();
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  const deleteBeneficiary = async () => {
    setSaving(true);
    try {
      await api.delete(`/beneficiaries/${modal.row.id}`);
      setBeneficiariesData((current) => current.filter((item) => item.id !== modal.row.id));
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  const updateBeneficiaryStatus = async (row, status) => {
    const display = status === 'platform_verified'
      ? { status: 'معتمد', raw_status: status, statusColor: 'text-emerald-600', dot: 'bg-emerald-500', showActions: true }
      : { status: 'ملغي', raw_status: status, statusColor: 'text-gray-400', dot: 'bg-gray-400', showActions: true };

    await api.patch(`/beneficiaries/${row.id}/status`, { status });

    setBeneficiariesData((current) =>
      current.map((item) => item.id === row.id ? { ...item, ...display } : item)
    );
  };

  const confirmStatusChange = async () => {
    setSaving(true);
    try {
      await updateBeneficiaryStatus(modal.row, modal.status);
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <div
      className="flex h-screen bg-[#f5f8fc] font-sans"
      dir="rtl"
    >
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AdminTopNav />

        <main className="flex-1 space-y-4 overflow-x-hidden overflow-y-auto p-3 sm:p-4 lg:space-y-6 lg:p-6">

          {/* EXPORT BUTTONS */}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">

            <button
              onClick={openCreateModal}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b4f86] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#061f3d]"
            >
              <Plus size={16} />
              إضافة مستفيد
            </button>

            <button
              onClick={handleExportPDF}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0875d1] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#149684]"
            >
              <FileText size={16} />
              تصدير PDF
            </button>

            <button
              onClick={handleExportExcel}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#0875d1] px-4 py-2.5 text-sm font-bold text-[#0875d1] transition hover:bg-[#0875d1] hover:text-white"
            >
              <FileSpreadsheet size={16} />
              تصدير Excel
            </button>

          </div>

          {/* STATS */}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">

            <AdminStatCard
              label="طلبات الإنضمام"
              value={stats.join_requests}
              unit="عائلات"
              color="border-red-500"
              icon={<UserPlus size={20} />}
              badge="+125 الشهر الحالي"
            />

            <AdminStatCard
              label="إجمالي الأرامل"
              value={stats.widows}
              unit="أرملة"
              color="border-orange-500"
              icon={<Users size={20} />}
            />

            <AdminStatCard
              label="إجمالي الأيتام"
              value={stats.orphans}
              unit="يتيم/ة"
              color="border-emerald-600"
              icon={<Baby size={20} />}
            />

            <AdminStatCard
              label="الإحتياجات الخاصة"
              value={stats.special_needs}
              unit="ذوي إحتياجات"
              color="border-stone-400"
              icon={
                <PersonStanding size={20} />
              }
            />

          </div>

          {/* TABLE */}

          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

            {/* HEADER */}

            <div className="flex flex-col gap-3 bg-gradient-to-l from-[#159a63] to-[#0875d1] p-3 font-bold text-white shadow-sm shadow-[#0875d1]/15 sm:flex-row sm:items-center sm:justify-between sm:p-4">

              <span>
                🗒 قائمة المستفيدين
              </span>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate('/admin/rejected-requests')}
                  className="flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 text-sm"
                >
                  <XCircle size={16} />
                  الطلبات المرفوضة
                </button>

                <button
                  onClick={() =>
                    setShowFilter(!showFilter)
                  }
                  className="flex items-center gap-2"
                >
                  <Filter size={16} />
                  <span className="text-sm">
                    فلترة
                  </span>
                </button>
              </div>

            </div>

            {/* FILTER */}

            {showFilter && (
              <div className="grid grid-cols-1 gap-4 bg-gradient-to-l from-[#061f3d] to-[#0b4f86] p-4 sm:grid-cols-2 lg:grid-cols-4">

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-white">فلترة حسب المنطقة</span>
                  <select
                  value={filters.region}
                  onChange={(e) => {
                    setCurrentPage(1);

                    setFilters({
                      ...filters,
                      region: e.target.value,
                    });
                  }}
                  className="ui-field px-3 py-2 text-sm"
                >
                  <option>الكل</option>
                  {regionOptions.map((region) => (
                    <option key={region}>{region}</option>
                  ))}
                </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-white">فلترة حسب الحالة</span>
                  <select
                  value={filters.status}
                  onChange={(e) => {
                    setCurrentPage(1);

                    setFilters({
                      ...filters,
                      status: e.target.value,
                    });
                  }}
                  className="ui-field px-3 py-2 text-sm"
                >
                  <option>الكل</option>
                  <option>معتمد</option>
                  <option>جاري</option>
                  <option>ملغي</option>
                </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-white">فلترة حسب عدد أفراد الأسرة</span>
                  <select
                  value={filters.family}
                  onChange={(e) => {
                    setCurrentPage(1);

                    setFilters({
                      ...filters,
                      family: e.target.value,
                    });
                  }}
                  className="ui-field px-3 py-2 text-sm"
                >
                  <option>الكل</option>
                  <option>1-3</option>
                  <option>4-6</option>
                  <option>7+</option>
                </select>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setFilters({ region: 'الكل', status: 'الكل', family: 'الكل' });
                    setCurrentPage(1);
                  }}
                  className="bg-white text-[#0b4f86] rounded-xl font-bold"
                >
                  إعادة ضبط
                </button>

              </div>
            )}

            {/* TABLE */}

            <div className="overflow-x-auto">

              <table className="ui-table w-full text-right text-sm">

                <thead>
                  <tr className="bg-[#0b4f86] text-white">

                    <th className="p-4">
                      اسم المستفيد
                    </th>

                    <th className="p-4">
                      عدد أفراد الأسرة
                    </th>

                    <th className="p-4">
                      المنطقة الحالية
                    </th>

                    <th className="p-4">
                      الحالة
                    </th>

                    <th className="p-4 text-center">
                      الإجراء
                    </th>

                  </tr>
                </thead>

                <tbody>

                  {paginatedRows.map((row) => {
                    const actions = requestActionVisibility(row);

                    return (
                    <tr
                      key={row.id}
                      onClick={() =>
                        navigate(
                          `/admin/beneficiaries/${row.id}`
                        )
                      }
                      className="border-b hover:bg-gray-50 transition cursor-pointer"
                    >

                      <td className="p-4 font-bold">
                        {row.name}
                      </td>

                      <td className="p-4">
                        {row.family} أفراد
                      </td>

                      <td className="p-4">
                        {row.region}
                      </td>

                      <td
                        className={`p-4 font-bold ${row.statusColor}`}
                      >
                        <div className="flex items-center gap-2">

                          <div
                            className={`w-2 h-2 rounded-full ${row.dot}`}
                          ></div>

                          {row.status}

                        </div>
                      </td>

                      <td
                        className="p-4"
                        onClick={(e) =>
                          e.stopPropagation()
                        }
                      >

                        <div className="flex justify-center gap-2">

                          {actions.showDecisionActions && (
                            <>
                              <CheckCircle
                                size={16}
                                className="text-emerald-500 cursor-pointer"
                                onClick={() => setModal({ type: 'status', row, status: 'platform_verified' })}
                              />

                              <XCircle
                                size={16}
                                className="text-red-500 cursor-pointer"
                                onClick={() => setModal({ type: 'status', row, status: 'rejected' })}
                              />
                            </>
                          )}

                          {actions.showManagementActions && (
                            <>
                              <Edit3
                                size={16}
                                className="text-blue-600 cursor-pointer"
                                onClick={() => openEditModal(row)}
                              />

                              <Trash2
                                size={16}
                                className="text-red-600 cursor-pointer"
                                onClick={() => setModal({ type: 'delete', row, status: null })}
                              />

                              <Eye
                                size={16}
                                className="text-gray-500 cursor-pointer"
                                onClick={() =>
                                  navigate(
                                    `/admin/beneficiaries/${row.id}`
                                  )
                                }
                              />
                            </>
                          )}

                        </div>

                      </td>

                    </tr>
                  )})}

                </tbody>

              </table>

            </div>

            {/* PAGINATION */}

            <div className="flex justify-between items-center px-4 py-3 border-t text-sm text-gray-500">

              <span>
                عرض{' '}
                {(currentPage - 1) *
                  rowsPerPage +
                  1}
                {' - '}
                {Math.min(
                  currentPage * rowsPerPage,
                  filteredRows.length
                )}
                {' '}
                من {filteredRows.length} مستفيد
              </span>

              <div className="flex items-center gap-2">

                <button
                  onClick={() =>
                    setCurrentPage((prev) =>
                      prev > 1
                        ? prev - 1
                        : prev
                    )
                  }
                  className="px-3 py-1 rounded border hover:bg-gray-100"
                >
                  السابق
                </button>

                {[...Array(totalPages)].map(
                  (_, index) => (
                    <button
                      key={index}
                      onClick={() =>
                        setCurrentPage(
                          index + 1
                        )
                      }
                      className={`px-3 py-1 rounded transition ${
                        currentPage ===
                        index + 1
                          ? 'bg-[#0b4f86] text-white'
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      {index + 1}
                    </button>
                  )
                )}

                <button
                  onClick={() =>
                    setCurrentPage((prev) =>
                      prev < totalPages
                        ? prev + 1
                        : prev
                    )
                  }
                  className="px-3 py-1 rounded border hover:bg-gray-100"
                >
                  التالي
                </button>

              </div>

            </div>

          </div>

          {/* ================= PERMISSIONS ================= */}

          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

            <div className="bg-[#0b4f86] text-white p-4 font-bold">
              الصلاحيات للمستفيدين
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">

              {permissions.map((permission) => (
                <div
                  key={permission.id}
                  onClick={() =>
                    togglePermission(permission.id)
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
                        <CheckCircle size={16} />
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

        </main>

        <footer className="bg-[#0b4f86] text-white py-2 text-center text-sm">
          بياناتك مشفرة ومحمية بالكامل،
          نحن نلتزم بأعلى مراحل معايير
          الخصوصية
        </footer>

        <AdminActionModal
          open={modal.type === 'form'}
          title={modal.row ? 'تعديل مستفيد' : 'إضافة مستفيد'}
          confirmLabel={modal.row ? 'حفظ التعديلات' : 'إضافة'}
          loading={saving}
          onConfirm={saveBeneficiary}
          onClose={closeModal}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              ['full_name', 'الاسم الكامل', 'text'],
              ['email', 'البريد الإلكتروني', 'email'],
              ['national_id', 'رقم الهوية', 'text'],
              ['phone', 'رقم الجوال', 'text'],
              ['date_of_birth', 'تاريخ الميلاد', 'date'],
              ['family_size', 'عدد أفراد الأسرة', 'number'],
              ['address', 'العنوان', 'text'],
              ['geographic_location', 'المنطقة', 'text'],
            ].map(([field, label, type]) => (
              <label key={field} className="text-sm font-bold text-gray-700">
                {label}
                {field === 'geographic_location' ? (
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
                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                  />
                )}
              </label>
            ))}



            <label className="text-sm font-bold text-gray-700">
              الجنس
              <select
                value={form.gender}
                onChange={(e) => updateForm('gender', e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
              >
                <option value="female">أنثى</option>
                <option value="male">ذكر</option>
              </select>
            </label>
          </div>
        </AdminActionModal>

        <AdminActionModal
          open={modal.type === 'delete'}
          title="حذف مستفيد"
          description={`هل تريد حذف ${modal.row?.name || 'هذا المستفيد'}؟ لا يمكن التراجع عن هذه العملية.`}
          confirmLabel="حذف"
          confirmTone="danger"
          loading={saving}
          onConfirm={deleteBeneficiary}
          onClose={closeModal}
        />

        <AdminActionModal
          open={modal.type === 'status'}
          title="تغيير حالة المستفيد"
          description={`سيتم ${modal.status === 'platform_verified' ? 'اعتماد' : 'رفض'} ${modal.row?.name || 'هذا المستفيد'}.`}
          confirmLabel="تأكيد"
          loading={saving}
          onConfirm={confirmStatusChange}
          onClose={closeModal}
        />

      </div>
    </div>
  );
};

export default AdminBeneficiaries;
