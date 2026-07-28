import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  AlertTriangle,
  CheckSquare,
  Store,
  Eye,
  Edit3,
  Trash2,
  Plus,
  FileText,
  FileSpreadsheet,
  Filter,
  XCircle,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';


import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminTopNav from '../../components/admin/AdminTopNav';
import AdminStatCard from '../../components/admin/AdminStatCard';
import AdminActionModal from '../../components/admin/AdminActionModal';
import api from '../../lib/api';
import GazaLocationSelect from '../../components/common/GazaLocationSelect';
import {
  isAcceptedRequest,
  isRejectedRequest,
  isReviewRequest,
  requestActionVisibility,
} from '../../lib/adminRequestStatus';

const permissionsData = [
  {
    id: 1,
    label: 'تعديل البيانات الخاصة بها',
    enabled: true,
  },

  {
    id: 2,
    label: 'حذف طلب',
    enabled: true,
  },

  {
    id: 3,
    label: 'تذكير كلمة مرور',
    enabled: true,
  },

  {
    id: 4,
    label: 'التواصل مع المندوب',
    enabled: true,
  },

  {
    id: 5,
    label: 'التواصل مع المؤسسة',
    enabled: false,
  },

  {
    id: 6,
    label: 'إنشاء طلب إضافة',
    enabled: true,
  },

  {
    id: 7,
    label: 'تعديل طلب المستفيد',
    enabled: false,
  },

  {
    id: 8,
    label: 'إنشاء qr code',
    enabled: false,
  },

  {
    id: 9,
    label: 'تصدير تقرير',
    enabled: true,
  },

  {
    id: 10,
    label: 'مشاهدة تقرير الاستلام',
    enabled: true,
  },
];

const AdminASO = () => {

  const navigate = useNavigate();

  // ================= STATES =================

  const [showFilter, setShowFilter] =
    useState(false);

  const [permissions, setPermissions] =
    useState(permissionsData);
  const [organizationsData, setOrganizationsData] = useState([]);
  const [modal, setModal] = useState({ type: null, row: null, action: null });
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    license_number: '',
    owner_name: '',
    owner_email: '',
    password: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    status: 'pending',
  });

  const [filters, setFilters] = useState({
    status: 'الكل',
    region: 'الكل',
    projects: 'الكل',
  });

  const fetchOrganizations = () => {
    Promise.all([
      api.get('/admin/institutions'),
      api.get('/admin/permissions/institutions'),
    ])
      .then(([response, permissionsResponse]) => {
        setOrganizationsData(response.data.data);
        setPermissions(permissionsResponse.data.permissions);
      })
      .catch((error) => console.error(error));
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const stats = useMemo(() => {
    const total = organizationsData.length;
    const pending = organizationsData.filter(isReviewRequest).length;
    const active = organizationsData.filter(isAcceptedRequest).length;
    const rejected = organizationsData.filter(isRejectedRequest).length;
    const reportCoverage = total > 0 ? Math.round((active / total) * 100) : 0;

    return {
      joinRequests: pending,
      pending,
      reportCoverage,
      active,
      rejected,
    };
  }, [organizationsData]);

  const regionOptions = useMemo(() => (
    [...new Set(organizationsData.map((row) => row.region).filter(Boolean))]
  ), [organizationsData]);

  // ================= PAGINATION =================

  const [currentPage, setCurrentPage] =
    useState(1);

  const rowsPerPage = 5;

  // ================= FILTER =================

  const filteredRows = useMemo(() => {

    return organizationsData.filter((row) => {

      const matchStatus =
        filters.status === 'الكل' ||
        row.status === filters.status;

      const matchRegion =
        filters.region === 'الكل' ||
        row.region === filters.region;

      let matchProjects = true;

      if (filters.projects === '1-3') {
        matchProjects =
          row.projects >= 1 &&
          row.projects <= 3;
      }

      if (filters.projects === '4-6') {
        matchProjects =
          row.projects >= 4 &&
          row.projects <= 6;
      }

      if (filters.projects === '7+') {
        matchProjects = row.projects >= 7;
      }

      return (
        matchStatus &&
        matchRegion &&
        matchProjects
      );

    });

  }, [filters, organizationsData]);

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

    const excelData = filteredRows.map(
      (row) => ({
        'اسم المؤسسة': row.name,
        'عدد المناديب': row.delegates,
        المنطقة: row.region,
        'تاريخ الانضمام': row.date,
        'عدد المشاريع': row.projects,
        الحالة: row.status,
      })
    );

    const worksheet =
      XLSX.utils.json_to_sheet(excelData);

    const workbook =
      XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Organizations'
    );

    XLSX.writeFile(
      workbook,
      'organizations.xlsx'
    );
  };

  // ================= EXPORT PDF =================

  const handleExportPDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');

    const doc = new jsPDF();

    autoTable(doc, {
      head: [
        [
          'الحالة',
          'عدد المشاريع',
          'تاريخ الانضمام',
          'المنطقة',
          'عدد المناديب',
          'اسم المؤسسة',
        ],
      ],

      body: filteredRows.map((row) => [
        row.status,
        row.projects,
        row.date,
        row.region,
        row.delegates,
        row.name,
      ]),
    });

    doc.save('organizations.pdf');
  };

  // ================= PERMISSIONS =================

  const togglePermission = async (id) => {
    const currentPermission = permissions.find((permission) => permission.id === id);
    if (!currentPermission) return;

    const nextEnabled = !currentPermission.enabled;

    setPermissions((current) =>
      current.map((item) =>
        item.id === id ? { ...item, enabled: nextEnabled } : item
      )
    );

    try {
      const response = await api.patch(`/admin/permissions/institutions/${id}`, {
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

  const updateOrganizationStatus = async (row, action) => {
    const response = await api.post(`/institutions/${row.id}/${action}`);
    const approved = action === 'approve';

    setOrganizationsData((current) =>
      current.map((item) =>
        item.id === row.id
          ? {
              ...item,
              status: approved ? 'معتمد' : 'ملغي',
              statusColor: approved ? 'text-emerald-600' : 'text-gray-400',
              dot: approved ? 'bg-emerald-500' : 'bg-gray-400',
              showActions: true,
              raw_status: response.data.status,
            }
          : item
      )
    );
  };

  const closeModal = () => {
    setModal({ type: null, row: null, action: null });
    setSaving(false);
  };

  const openCreateModal = () => {
    setForm({
      name: '',
      license_number: '',
      owner_name: '',
      owner_email: '',
      password: '',
      email: '',
      phone: '',
      city: '',
      address: '',
      status: 'pending',
    });
    setModal({ type: 'form', row: null, action: null });
  };

  const openEditModal = async (row) => {
    const response = await api.get(`/institutions/${row.id}`);
    const item = response.data;

    setForm({
      name: item.name || '',
      license_number: item.license_number || '',
      owner_name: item.owner?.name || '',
      owner_email: item.owner?.email || item.email || '',
      password: '',
      email: item.email || '',
      phone: item.phone || '',
      city: item.city || '',
      address: item.address || '',
      status: item.status || 'pending',
    });
    setModal({ type: 'form', row, action: null });
  };

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const saveOrganization = async () => {
    setSaving(true);
    const payload = { ...form };
    if (!payload.password) delete payload.password;

    try {
      if (modal.row) {
        await api.put(`/institutions/${modal.row.id}`, payload);
      } else {
        await api.post('/institutions', payload);
      }
      fetchOrganizations();
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  const deleteOrganization = async () => {
    setSaving(true);
    try {
      await api.delete(`/institutions/${modal.row.id}`);
      setOrganizationsData((current) => current.filter((item) => item.id !== modal.row.id));
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  const confirmOrganizationStatus = async () => {
    setSaving(true);
    try {
      await updateOrganizationStatus(modal.row, modal.action);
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

        <main className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* ================= EXPORT ================= */}

          <div className="flex flex-wrap gap-3">

            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 bg-[#0b4f86] hover:bg-[#061f3d] text-white px-5 py-2 rounded-xl text-sm font-bold transition"
            >
              <Plus size={16} />
              إضافة مؤسسة
            </button>

            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 bg-[#0875d1] hover:bg-[#149684] text-white px-5 py-2 rounded-xl text-sm font-bold transition"
            >
              <FileText size={16} />
              تصدير PDF
            </button>

            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 border border-[#0875d1] text-[#0875d1] hover:bg-[#0875d1] hover:text-white px-5 py-2 rounded-xl text-sm font-bold transition"
            >
              <FileSpreadsheet size={16} />
              تصدير Excel
            </button>

          </div>

          {/* ================= STATS ================= */}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

            <AdminStatCard
              label="طلبات الإنضمام"
              value={stats.joinRequests}
              unit="مؤسسات"
              color="border-red-500"
              icon={<UserPlus size={20} />}
              badge="+125 الشهر الحالي"
            />

            <AdminStatCard
              label="مؤسسات معلقة"
              value={stats.pending}
              unit="طلب"
              color="border-amber-500"
              icon={<AlertTriangle size={20} />}
            />

            <AdminStatCard
              label="التقارير الممثلة"
              value={`${stats.reportCoverage}%`}
              unit=""
              color="border-emerald-600"
              icon={<CheckSquare size={20} />}
            />

            <AdminStatCard
              label="المؤسسة المشتركة"
              value={stats.active}
              unit="مؤسسة"
              color="border-stone-400"
              icon={<Store size={20} />}
            />

          </div>

          {/* ================= TABLE ================= */}

          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

            {/* HEADER */}

            <div className="bg-gradient-to-l from-[#159a63] to-[#0875d1] p-4 text-white shadow-sm shadow-[#0875d1]/15 font-bold flex justify-between items-center">

              <span className="flex items-center gap-1">
                🗒 قائمة المؤسسات
              </span>

              <button
                className="flex items-center gap-2"
                onClick={() =>
                  setShowFilter(!showFilter)
                }
              >
                <Filter size={16} />

                <span className="text-sm">
                  فلترة
                </span>

              </button>

            </div>

            {/* FILTER */}

            {showFilter && (

              <div className="grid grid-cols-1 gap-4 bg-gradient-to-l from-[#061f3d] to-[#0b4f86] p-4 sm:grid-cols-2 lg:grid-cols-4">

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
                  <span className="text-xs font-bold text-white">فلترة حسب عدد المشاريع</span>
                  <select
                  value={filters.projects}
                  onChange={(e) => {
                    setCurrentPage(1);

                    setFilters({
                      ...filters,
                      projects: e.target.value,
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
                    setFilters({ status: 'الكل', region: 'الكل', projects: 'الكل' });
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
                      اسم المؤسسة
                    </th>

                    <th className="p-4">
                      عدد المناديب
                    </th>

                    <th className="p-4">
                      تاريخ الإنضمام
                    </th>

                    <th className="p-4">
                      عدد المشاريع المنجزة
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
                          `/admin/associations/${row.id}`
                        )
                      }
                      className="border-b hover:bg-gray-50 transition cursor-pointer"
                    >

                      <td className="p-4 font-bold">
                        {row.name}
                      </td>

                      <td className="p-4">
                        {row.delegates}
                      </td>

                      <td className="p-4">
                        {row.date}
                      </td>

                      <td className="p-4">
                        {row.projects} مشاريع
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
                              <CheckCircle2
                                size={16}
                                className="text-emerald-500 cursor-pointer"
                                onClick={() => setModal({ type: 'status', row, action: 'approve' })}
                              />

                              <XCircle
                                size={16}
                                className="text-red-500 cursor-pointer"
                                onClick={() => setModal({ type: 'status', row, action: 'suspend' })}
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
                                onClick={() => setModal({ type: 'delete', row, action: null })}
                              />

                              <Eye
                                size={16}
                                className="text-gray-500 cursor-pointer"
                                onClick={() =>
                                  navigate(
                                    `/admin/associations/${row.id}`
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
                من {filteredRows.length} مؤسسة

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
              الصلاحيات للمؤسسات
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

        </main>

        <footer className="bg-[#0b4f86] text-white py-2 text-center text-sm">
          بياناتك مشفرة ومحمية بالكامل،
          نحن نلتزم بأعلى مراحل معايير الخصوصية
        </footer>

        <AdminActionModal
          open={modal.type === 'form'}
          title={modal.row ? 'تعديل مؤسسة' : 'إضافة مؤسسة'}
          confirmLabel={modal.row ? 'حفظ التعديلات' : 'إضافة'}
          loading={saving}
          onConfirm={saveOrganization}
          onClose={closeModal}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              ['name', 'اسم المؤسسة', 'text'],
              ['license_number', 'رقم الترخيص', 'text'],
              ['owner_name', 'اسم المسؤول', 'text'],
              ['owner_email', 'بريد المسؤول', 'email'],
              ...(!modal.row ? [['password', 'كلمة المرور', 'password']] : []),
              ['email', 'بريد المؤسسة', 'email'],
              ['phone', 'رقم التواصل', 'text'],
              ['city', 'المدينة', 'text'],
            ].map(([field, label, type]) => (
              <label key={field} className="text-sm font-bold text-gray-700">
                {label}
                {field === 'city' ? (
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
              الحالة
              <select
                value={form.status}
                onChange={(e) => updateForm('status', e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
              >
                <option value="pending">قيد المراجعة</option>
                <option value="active">معتمدة</option>
                <option value="suspended">موقوفة</option>
              </select>
            </label>

            <label className="md:col-span-2 text-sm font-bold text-gray-700">
              العنوان
              <textarea
                value={form.address}
                onChange={(e) => updateForm('address', e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
              />
            </label>
          </div>
        </AdminActionModal>

        <AdminActionModal
          open={modal.type === 'delete'}
          title="حذف مؤسسة"
          description={`هل تريد حذف ${modal.row?.name || 'هذه المؤسسة'}؟ سيتم حذف حساب المسؤول المرتبط بها.`}
          confirmLabel="حذف"
          confirmTone="danger"
          loading={saving}
          onConfirm={deleteOrganization}
          onClose={closeModal}
        />

        <AdminActionModal
          open={modal.type === 'status'}
          title="تغيير حالة المؤسسة"
          description={`سيتم ${modal.action === 'approve' ? 'اعتماد' : 'إيقاف'} ${modal.row?.name || 'هذه المؤسسة'}.`}
          confirmLabel="تأكيد"
          loading={saving}
          onConfirm={confirmOrganizationStatus}
          onClose={closeModal}
        />

      </div>

    </div>
  );
};

export default AdminASO;
