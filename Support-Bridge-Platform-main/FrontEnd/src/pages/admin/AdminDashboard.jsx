import {
  Users,
  Building2,
  ClipboardList,
  UserPlus,
  FileText,
  LayoutGrid,
  AlertCircle,
  Eye,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  Plus,
  Filter,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line,
  YAxis,
} from "recharts";

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminTopNav from "../../components/admin/AdminTopNav";
import AdminStatCard from "../../components/admin/AdminStatCard";
import AdminActionModal from "../../components/admin/AdminActionModal";
import {
  requestActionVisibility,
  visibleDashboardRequests,
} from "../../lib/adminRequestStatus";
import GazaLocationSelect from '../../components/common/GazaLocationSelect';

const emptyBeneficiaryForm = {
  full_name: "",
  email: "",
  national_id: "",
  phone: "",
  date_of_birth: "",
  gender: "female",
  family_size: 1,
  address: "",
  geographic_location: "",
  humanitarian_condition: "displaced_household",
  status: "submitted",
};

const emptyInstitutionForm = {
  name: "",
  license_number: "",
  owner_name: "",
  owner_email: "",
  password: "",
  email: "",
  phone: "",
  city: "",
  address: "",
  status: "pending",
};

const emptyInstitutionFiles = {
  logo_image: null,
  work_license_image: null,
  commercial_register_image: null,
};

const AdminDashboard = () => {
  const navigate = useNavigate();

  /* =========================
     STATES
  ========================= */

  const [stats, setStats] = useState({ beneficiaries: 0, organizations: 0, deliveries: 0 });

  const [barData, setBarData] = useState([]);

  const [lineData, setLineData] = useState([]);

  const [activities, setActivities] = useState([]);

  const [tableRows, setTableRows] = useState([]);
  const [allTableRows, setAllTableRows] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState({ type: null, row: null, action: null });
  const [requestType, setRequestType] = useState("beneficiary");
  const [beneficiaryForm, setBeneficiaryForm] = useState(emptyBeneficiaryForm);
  const [institutionForm, setInstitutionForm] = useState(emptyInstitutionForm);
  const [institutionFiles, setInstitutionFiles] = useState(emptyInstitutionFiles);

  const [showFilter, setShowFilter] = useState(false);

  const [filters, setFilters] = useState({
    type: "",
    status: "",
  });

  /* =========================
     COLORS
  ========================= */

  const getCardColor = (value) => {
    if (value >= 1000) return "border-orange-400";
    if (value >= 10) return "border-emerald-600";
    return "border-stone-400";
  };

  /* =========================
     ICONS
  ========================= */

  const getActivityIcon = (type) => {
    switch (type) {
      case "beneficiary":
        return <UserPlus size={16} />;
      case "report":
        return <FileText size={16} />;
      case "organization":
        return <LayoutGrid size={16} />;
      default:
        return <AlertCircle size={16} />;
    }
  };

  /* =========================
     FETCH DATA
  ========================= */

  const fetchDashboardData = async () => {
    try {
      setError('');

      const response = await api.get("/admin/dashboard");
      setStats(response.data.stats || { beneficiaries: 0, organizations: 0, deliveries: 0 });
      setBarData(Array.isArray(response.data.barChart) ? response.data.barChart : []);
      setLineData(Array.isArray(response.data.lineChart) ? response.data.lineChart : []);
      setActivities(Array.isArray(response.data.activities) ? response.data.activities : []);
      const requests = visibleDashboardRequests(
        Array.isArray(response.data.requests) ? response.data.requests : []
      );
      setTableRows(requests);
      setAllTableRows(requests);

    } catch (error) {
      setError(error.response?.data?.message || 'تعذر تحميل بيانات لوحة التحكم');
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  /* =========================
     FILTERS
  ========================= */

  const applyFilters = async () => {
    try {
      const filtered = allTableRows.filter((item) => {
        const typeMatch = filters.type
          ? item.type === filters.type
          : true;

        const statusMatch = filters.status
          ? item.status === filters.status
          : true;

        return typeMatch && statusMatch;
      });

      setTableRows(filtered);

    } catch (error) {
      setError(error.response?.data?.message || 'تعذر تطبيق الفلاتر');
    }
  };

  /* =========================
     REJECT REQUEST
  ========================= */

  const requestNumericId = (row) => row.entity_id || Number(String(row.id).replace(/\D/g, ''));

  const requestKind = (row) => row.entity_type || (row.type === 'مؤسسة' ? 'institution' : 'beneficiary');

  const closeModal = () => {
    setModal({ type: null, row: null, action: null });
    setSaving(false);
  };

  const refreshAfterMutation = async () => {
    await fetchDashboardData();
    closeModal();
  };

  const rejectRequest = async (row) => {
    try {
      const id = requestNumericId(row);

      if (requestKind(row) === 'institution' && id) {
        await api.post(`/institutions/${id}/suspend`);
      } else if (id) {
        await api.patch(`/beneficiaries/${id}/status`, { status: 'rejected' });
      }

      setTableRows((prev) => prev.filter((item) => item.id !== row.id));
      setAllTableRows((prev) => prev.filter((item) => item.id !== row.id));
    } catch (error) {
      setError(error.response?.data?.message || 'تعذر رفض الطلب');
    }
  };

  const approveRequest = async (row) => {
    const id = requestNumericId(row);

    if (requestKind(row) === 'institution' && id) {
      await api.post(`/institutions/${id}/approve`);
    } else if (id) {
      await api.patch(`/beneficiaries/${id}/status`, { status: 'platform_verified' });
    }

    await refreshAfterMutation();
  };

  const deleteRequest = async () => {
    setSaving(true);
    try {
      const id = requestNumericId(modal.row);
      if (requestKind(modal.row) === 'institution') {
        await api.delete(`/institutions/${id}`);
      } else {
        await api.delete(`/beneficiaries/${id}`);
      }
      await refreshAfterMutation();
    } catch (error) {
      setError(error.response?.data?.message || 'تعذر حذف الطلب');
      setSaving(false);
    }
  };

  const confirmStatusAction = async () => {
    setSaving(true);
    try {
      if (modal.action === 'approve') {
        await approveRequest(modal.row);
      } else {
        await rejectRequest(modal.row);
        closeModal();
      }
    } catch (error) {
      setError(error.response?.data?.message || 'تعذر تغيير حالة الطلب');
      setSaving(false);
    }
  };

  const openCreateModal = () => {
    setRequestType("beneficiary");
    setBeneficiaryForm(emptyBeneficiaryForm);
    setInstitutionForm(emptyInstitutionForm);
    setInstitutionFiles(emptyInstitutionFiles);
    setModal({ type: "form", row: null, action: null });
  };

  const openEditModal = async (row) => {
    const id = requestNumericId(row);

    if (requestKind(row) === 'institution') {
      const response = await api.get(`/institutions/${id}`);
      const item = response.data;
      setRequestType("institution");
      setInstitutionForm({
        name: item.name || "",
        license_number: item.license_number || "",
        owner_name: item.owner?.name || "",
        owner_email: item.owner?.email || item.email || "",
        password: "",
        email: item.email || "",
        phone: item.phone || "",
        city: item.city || "",
        address: item.address || "",
        status: item.status || "pending",
      });
      setInstitutionFiles(emptyInstitutionFiles);
    } else {
      const response = await api.get(`/beneficiaries/${id}`);
      const item = response.data;
      setRequestType("beneficiary");
      setBeneficiaryForm({
        full_name: item.full_name || "",
        email: item.user?.email || "",
        national_id: item.national_id || "",
        phone: item.phone || "",
        date_of_birth: item.date_of_birth ? String(item.date_of_birth).slice(0, 10) : "",
        gender: item.gender || "female",
        family_size: item.family_size || 1,
        address: item.address || "",
        geographic_location: item.geographic_location || "",
        humanitarian_condition: item.humanitarian_condition || "displaced_household",
        status: item.status || "submitted",
      });
      setInstitutionFiles(emptyInstitutionFiles);
    }

    setModal({ type: "form", row, action: null });
  };

  const saveRequest = async () => {
    setSaving(true);
    try {
      if (requestType === "institution") {
        const payload = new FormData();

        Object.entries(institutionForm).forEach(([key, value]) => {
          if (key === "password" && !value) {
            return;
          }

          payload.append(key, value ?? "");
        });

        Object.entries(institutionFiles).forEach(([key, file]) => {
          if (file) {
            payload.append(key, file);
          }
        });

        if (modal.row) {
          payload.append("_method", "PUT");
          await api.post(`/institutions/${requestNumericId(modal.row)}`, payload);
        } else {
          await api.post('/institutions', payload);
        }
      } else {
        const payload = {
          ...beneficiaryForm,
          family_size: Number(beneficiaryForm.family_size),
        };

        if (modal.row) {
          await api.put(`/beneficiaries/${requestNumericId(modal.row)}`, payload);
        } else {
          await api.post('/beneficiaries', payload);
        }
      }

      await refreshAfterMutation();
    } catch (error) {
      setError(error.response?.data?.message || 'تعذر حفظ الطلب');
      setSaving(false);
    }
  };

  /* =========================
     VIEW REQUEST
  ========================= */

  const viewRequest = (row) => {
    const id = requestNumericId(row);
    const path = requestKind(row) === 'institution'
      ? `/admin/associations/${id}`
      : `/admin/beneficiaries/${id}`;

    navigate(path);
  };

  return (
    <div
      className="flex h-screen bg-[#f3f7fc] font-sans"
      dir="rtl"
    >
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        <AdminTopNav theme="blue" />

        <main className="flex-1 space-y-6 overflow-x-hidden overflow-y-auto p-3 sm:p-4 lg:p-6">
          {error && (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* =========================
              STAT CARDS
          ========================= */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <AdminStatCard
              label="إجمالي المستفيدين"
              value={stats.beneficiaries}
              unit="مستفيد"
              color={getCardColor(stats.beneficiaries)}
              icon={<Users size={20} />}
            />

            <AdminStatCard
              label="المؤسسات الفعالة"
              value={stats.organizations}
              unit="مؤسسة"
              color={getCardColor(stats.organizations)}
              icon={<Building2 size={20} />}
            />

            <AdminStatCard
              label="التسليمات الفعالة"
              value={stats.deliveries}
              unit="مساعدة"
              color={getCardColor(stats.deliveries)}
              icon={<ClipboardList size={20} />}
            />

          </div>

          {/* =========================
              CHARTS
          ========================= */}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* BAR CHART */}

            <div className="lg:col-span-2 overflow-hidden rounded-2xl border border-[#d9e7f5] bg-white shadow-sm">

              <div className="p-4 flex justify-between items-center text-[#143a5c] font-bold">

                <span>
                  إحصائيات المستفيدين
                </span>

                <span className="text-[10px] bg-[#0875d1] text-white px-3 py-1 rounded-full">
                  6 أشهر السابقة
                </span>

              </div>

              <div className="px-6 pb-6">

                <ResponsiveContainer width="100%" height={250}>

                  <BarChart data={barData}>

                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      fontSize={12}
                    />

                    <Bar
                      dataKey="value"
                      radius={[5, 5, 0, 0]}
                    >
                      {barData.map((entry, i) => (
                        <Cell
                          key={i}
                          fill={
                            entry.value >= 700
                              ? "#0875d1"
                              : "#9cc7ed"
                          }
                        />
                      ))}
                    </Bar>

                  </BarChart>

                </ResponsiveContainer>

              </div>

            </div>

            {/* RIGHT SIDE */}

            <div className="space-y-4">

              {/* ACTIVITIES */}

              <div className="overflow-hidden rounded-2xl border border-[#d9e7f5] bg-white shadow-sm">

                <div className="p-4 font-bold text-[#143a5c]">
                  النشاطات الأخيرة
                </div>

                <div className="px-6 pb-6">

                  <div className="flex justify-between items-start">

                    {activities.map((a) => (
                      <div
                        key={a.id}
                        className="flex flex-col items-center gap-2 text-center"
                      >

                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${a.bg}`}
                        >
                          {getActivityIcon(a.type)}
                        </div>

                        <span className="text-[10px] text-gray-600 max-w-[60px]">
                          {a.text}
                        </span>

                      </div>
                    ))}

                  </div>

                </div>

              </div>

              {/* LINE CHART */}

              <div className="overflow-hidden rounded-2xl border border-[#d9e7f5] bg-white shadow-sm">

                <div className="p-4 font-bold text-[#143a5c]">
                  نشاط المتصفح
                </div>

                <div className="px-4 pb-4">

                  <ResponsiveContainer width="100%" height={120}>

                    <LineChart data={lineData}>

                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        fontSize={10}
                      />

                      <YAxis hide />

                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#0875d1"
                        strokeWidth={2}
                        dot={false}
                      />

                    </LineChart>

                  </ResponsiveContainer>

                </div>

              </div>

            </div>

          </div>

          {/* =========================
              TABLE
          ========================= */}

          <div className="overflow-hidden rounded-2xl border border-[#d9e7f5] bg-white shadow-sm">

            {/* HEADER */}

            <div className="p-4 flex justify-between items-center text-[#143a5c] font-bold">

              <span>
                طلبات الانضمام للمنصة
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={openCreateModal}
                  className="flex items-center gap-1 rounded-lg bg-[#0b4f86] px-3 py-2 text-xs font-bold text-white"
                >
                  <Plus size={16} />
                  إضافة طلب
                </button>

                <button
                  onClick={() => setShowFilter(!showFilter)}
                  className="flex items-center gap-2 rounded-lg bg-white/50 p-2"
                >
                  <Filter size={18} />
                </button>

                <button
                  onClick={() => navigate("/admin/rejected-requests")}
                  className="flex items-center gap-1 rounded-lg border border-[#0b4f86]/20 bg-white/60 px-3 py-2 text-xs font-bold text-[#143a5c]"
                >
                  <XCircle size={16} />
                  الطلبات المرفوضة
                </button>
              </div>

            </div>

            {/* FILTERS */}

            {showFilter && (

              <div className="bg-[#0b4f86] p-4 flex flex-wrap gap-4 items-center">

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-white">فلترة حسب نوع الطلب</span>
                  <select
                  value={filters.type}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      type: e.target.value,
                    })
                  }
                  className="bg-white rounded-lg px-4 py-2 text-sm outline-none"
                >
                  <option value="">
                    كل الأنواع
                  </option>

                  <option value="مؤسسة">
                    مؤسسة
                  </option>

                  <option value="مستفيد">
                    مستفيد
                  </option>

                </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-white">فلترة حسب حالة الطلب</span>
                  <select
                  value={filters.status}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      status: e.target.value,
                    })
                  }
                  className="bg-white rounded-lg px-4 py-2 text-sm outline-none"
                >
                  <option value="">
                    كل الحالات
                  </option>

                  <option value="معتمد">
                    معتمد
                  </option>

                  <option value="جاري">
                    جاري
                  </option>

                  <option value="مرفوض">
                    مرفوض
                  </option>

                </select>
                </label>

                <button
                  onClick={applyFilters}
                  className="bg-white text-[#0b4f86] px-4 py-2 rounded-lg font-bold text-sm"
                >
                  تطبيق الفلاتر
                </button>

              </div>

            )}

            {/* TABLE */}

            <div className="overflow-x-auto">

              <table className="ui-table w-full text-right text-sm">

                <thead>

                  <tr className="text-[#143a5c]">

                    <th className="p-4">
                      رقم الطلب
                    </th>

                    <th className="p-4">
                      اسم الجهة
                    </th>

                    <th className="p-4">
                      نوع الجهة
                    </th>

                    <th className="p-4">
                      تاريخ
                    </th>

                    <th className="p-4">
                      الحالة
                    </th>

                    <th className="p-4 text-left">
                      الإجراء
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {tableRows.map((row, i) => {
                    const actions = requestActionVisibility(row);

                    return (

                    <tr
                      key={i}
                      className="bg-white/40 hover:bg-[#eaf2fb] border-b"
                    >

                      <td className="p-4 font-mono">
                        {row.id}
                      </td>

                      <td className="p-4 font-bold">
                        {row.name}
                      </td>

                      <td className="p-4">
                        {row.type}
                      </td>

                      <td className="p-4">
                        {row.date}
                      </td>

                      <td
                        className={`p-4 font-bold ${row.statusColor}`}
                      >

                        <div className="flex items-center gap-2">

                          <span
                            className={`w-2 h-2 rounded-full ${row.dot}`}
                          ></span>

                          {row.status}

                        </div>

                      </td>

                      <td className="p-4">

                        <div className="flex justify-start gap-2">

                          {actions.showDecisionActions && (
                            <>
                              <CheckCircle2
                                size={16}
                                onClick={() => setModal({ type: 'status', row, action: 'approve' })}
                                className="text-emerald-600 cursor-pointer"
                              />

                              <XCircle
                                size={16}
                                onClick={() => setModal({ type: 'status', row, action: 'reject' })}
                                className="text-red-500 cursor-pointer"
                              />
                            </>
                          )}

                          {actions.showManagementActions && (
                            <>
                              <Edit3
                                size={16}
                                onClick={() => openEditModal(row)}
                                className="text-blue-600 cursor-pointer"
                              />

                              <Trash2
                                size={16}
                                onClick={() => setModal({ type: 'delete', row, action: null })}
                                className="text-red-600 cursor-pointer"
                              />

                              <Eye
                                size={16}
                                onClick={() => viewRequest(row)}
                                className="text-gray-500 cursor-pointer"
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

          </div>

        </main>

        <footer className="bg-gradient-to-l from-[#061f3d] to-[#0875d1] py-2 text-center text-sm text-white">
          بياناتك مشفرة ومحمية بالكامل
        </footer>

        <AdminActionModal
          open={modal.type === "form"}
          title={modal.row ? "تعديل طلب انضمام" : "إضافة طلب انضمام"}
          confirmLabel={modal.row ? "حفظ التعديلات" : "إضافة"}
          loading={saving}
          onConfirm={saveRequest}
          onClose={closeModal}
        >
          <div className="space-y-4">
            <label className="block text-sm font-bold text-gray-700">
              نوع الطلب
              <select
                value={requestType}
                disabled={Boolean(modal.row)}
                onChange={(event) => setRequestType(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal disabled:bg-gray-100"
              >
                <option value="beneficiary">مستفيد</option>
                <option value="institution">مؤسسة</option>
              </select>
            </label>

            {requestType === "beneficiary" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  ["full_name", "الاسم الكامل", "text"],
                  ["email", "البريد الإلكتروني", "email"],
                  ["national_id", "رقم الهوية", "text"],
                  ["phone", "رقم الجوال", "text"],
                  ["date_of_birth", "تاريخ الميلاد", "date"],
                  ["family_size", "عدد أفراد الأسرة", "number"],
                  ["address", "العنوان", "text"],
                  ["geographic_location", "المنطقة", "text"],
                ].map(([field, label, type]) => (
                  <label key={field} className="text-sm font-bold text-gray-700">
                    {label}
                    {field === "geographic_location" ? (
                      <GazaLocationSelect
                        value={beneficiaryForm[field]}
                        onChange={(event) => setBeneficiaryForm((current) => ({ ...current, [field]: event.target.value }))}
                        className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 font-normal"
                      />
                    ) : (
                      <input
                        type={type}
                        value={beneficiaryForm[field]}
                        onChange={(event) =>
                          setBeneficiaryForm((current) => ({
                            ...current,
                            [field]: event.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                      />
                    )}
                  </label>
                ))}

                <label className="text-sm font-bold text-gray-700">
                  الجنس
                  <select
                    value={beneficiaryForm.gender}
                    onChange={(event) =>
                      setBeneficiaryForm((current) => ({
                        ...current,
                        gender: event.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                  >
                    <option value="female">أنثى</option>
                    <option value="male">ذكر</option>
                  </select>
                </label>


              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  ["name", "اسم المؤسسة", "text"],
                  ["license_number", "رقم الترخيص", "text"],
                  ["owner_name", "اسم المسؤول", "text"],
                  ["owner_email", "بريد المسؤول", "email"],
                  ...(!modal.row ? [["password", "كلمة المرور", "password"]] : []),
                  ["email", "بريد المؤسسة", "email"],
                  ["phone", "رقم التواصل", "text"],
                  ["city", "المدينة", "text"],
                ].map(([field, label, type]) => (
                  <label key={field} className="text-sm font-bold text-gray-700">
                    {label}
                    {field === "city" ? (
                      <GazaLocationSelect
                        value={institutionForm[field]}
                        onChange={(event) => setInstitutionForm((current) => ({ ...current, [field]: event.target.value }))}
                        className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 font-normal"
                      />
                    ) : (
                      <input
                        type={type}
                        value={institutionForm[field]}
                        onChange={(event) =>
                          setInstitutionForm((current) => ({
                            ...current,
                            [field]: event.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                      />
                    )}
                  </label>
                ))}

                <label className="md:col-span-2 text-sm font-bold text-gray-700">
                  العنوان
                  <textarea
                    value={institutionForm.address}
                    onChange={(event) =>
                      setInstitutionForm((current) => ({
                        ...current,
                        address: event.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal"
                  />
                </label>
                {[
                  ["logo_image", "شعار المؤسسة"],
                  ["work_license_image", "رخصة العمل"],
                  ["commercial_register_image", "السجل التجاري"],
                ].map(([field, label]) => (
                  <label key={field} className="text-sm font-bold text-gray-700">
                    {label}
                    <input
                      type="file"
                      accept={field === "logo_image" ? ".jpg,.jpeg,.png,.webp" : ".jpg,.jpeg,.png,.webp,.pdf"}
                      onChange={(event) =>
                        setInstitutionFiles((current) => ({
                          ...current,
                          [field]: event.target.files?.[0] || null,
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-normal file:ml-3 file:rounded-md file:border-0 file:bg-[#1769aa] file:px-3 file:py-1.5 file:text-white"
                    />
                    {institutionFiles[field] ? (
                      <span className="mt-1 block text-xs font-normal text-[#1769aa]">
                        {institutionFiles[field].name}
                      </span>
                    ) : null}
                  </label>
                ))}
              </div>
            )}
          </div>
        </AdminActionModal>

        <AdminActionModal
          open={modal.type === "delete"}
          title="حذف طلب الانضمام"
          description={`هل تريد حذف طلب ${modal.row?.name || "هذه الجهة"}؟ لا يمكن التراجع عن هذه العملية.`}
          confirmLabel="حذف"
          confirmTone="danger"
          loading={saving}
          onConfirm={deleteRequest}
          onClose={closeModal}
        />

        <AdminActionModal
          open={modal.type === "status"}
          title="تغيير حالة الطلب"
          description={`سيتم ${modal.action === "approve" ? "اعتماد" : "رفض"} طلب ${modal.row?.name || "هذه الجهة"}.`}
          confirmLabel="تأكيد"
          loading={saving}
          onConfirm={confirmStatusAction}
          onClose={closeModal}
        />

      </div>
    </div>
  );
};

export default AdminDashboard;
