import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Filter,
  Check,
  ChevronRight,
  ChevronLeft,
  Star,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import api from "../../lib/api";
import AdminActionModal from "../../components/admin/AdminActionModal";

const AidManagement = () => {
  const navigate = useNavigate();

  /*
  =========================================
  STATES
  =========================================
  */

  const [project, setProject] = useState(null);

  const [beneficiaries, setBeneficiaries] = useState([]);

  const [selectedBeneficiaries, setSelectedBeneficiaries] = useState([]);

  const [loading, setLoading] = useState(true);
  const [messageModal, setMessageModal] = useState({ open: false, title: "", description: "" });

  /*
  =========================================
  PAGINATION
  =========================================
  */

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 2;

  /*
  =========================================
  DUMMY DATA
  =========================================
  */

  useEffect(() => {

    api.get('/aid-management')
      .then((response) => {
        setProject(response.data.project);
        setBeneficiaries(response.data.beneficiaries);
        setSelectedBeneficiaries(
          response.data.beneficiaries
            .filter((b) => b.selected)
            .map((b) => b.id)
        );
        setCurrentPage(response.data.pagination.current_page);
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));

  }, []);

  /*
  =========================================
  PAGINATION LOGIC
  =========================================
  */

  const totalPages = Math.ceil(
    beneficiaries.length / itemsPerPage
  );

  const paginatedBeneficiaries = beneficiaries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  /*
  =========================================
  TOGGLE BENEFICIARY
  =========================================
  */

  const toggleBeneficiary = (id) => {

    setSelectedBeneficiaries((prev) => {

      const updated =
        prev.includes(id)
          ? prev.filter((item) => item !== id)
          : [...prev, id];

      // ============================
      // API READY
      // ============================

      /*
      fetch(
        `http://localhost:8000/api/projects/${project.id}/beneficiaries`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            beneficiaries_ids: updated,
          }),
        }
      );
      */

      return updated;
    });
  };

  /*
  =========================================
  SEND REPORT
  =========================================
  */

  const sendReportToDelegate = async () => {

    try {

      const payload = {
        project_id: project.id,
        beneficiaries_ids: selectedBeneficiaries,
      };

      await api.post('/messages/send', {
        message: `تقرير مشروع ${payload.project_id}: ${payload.beneficiaries_ids.join(', ')}`,
      });

      setMessageModal({
        open: true,
        title: "تم الإرسال",
        description: "تم إرسال التقرير للمندوب بنجاح.",
      });

    } catch (error) {

      console.log(error);

      setMessageModal({
        open: true,
        title: "تعذر الإرسال",
        description: "حدث خطأ أثناء الإرسال.",
      });
    }
  };

  /*
  =========================================
  STATS COLORS
  =========================================
  */

  const statsCards = useMemo(() => {

    if (!project) return [];

    return [
      {
        title: "إجمالي المستفيدين",
        value: project.stats.total_beneficiaries,

        color:
          project.stats.total_beneficiaries > 1000
            ? "#E2A01B"
            : "#179C87",
      },

      {
        title: "متوسط حجم الأسرة",
        value: project.stats.average_family_size,

        color:
          project.stats.average_family_size >= 5
            ? "#179C87"
            : "#8A9164",
      },

      {
        title: "المدة الزمنية للإنجاز",
        value: `${project.stats.duration_days} يوم`,

        color:
          project.stats.duration_days > 5
            ? "#E2A01B"
            : "#8A9164",
      },
    ];
  }, [project]);

  const projectStatusLabel = project?.raw_status === 'completed' ? 'مكتمل' : project?.status;
  const deliveredCount = project?.stats?.delivered_beneficiaries ?? 0;
  const pendingCount = project?.stats?.pending_beneficiaries ?? 0;
  const feedbackCount = project?.stats?.feedback_count ?? 0;
  const averageRating = project?.stats?.average_rating ?? 0;

  const deliveryBadge = (beneficiary) => (
    beneficiary.received
      ? { label: 'استلم', className: 'bg-emerald-100 text-emerald-700' }
      : { label: 'لم يستلم', className: 'bg-amber-100 text-amber-700' }
  );

  /*
  =========================================
  LOADING
  =========================================
  */

  if (loading) {

    return (
      <div
        className="min-h-screen flex items-center justify-center text-2xl font-bold text-[#0b4f86]"
        dir="rtl"
      >
        جاري تحميل بيانات المشروع...
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#F2F2F2] text-[#0b4f86]"
      style={{ fontFamily: "Tajawal, sans-serif" }}
    >

      {/* HEADER */}

      <header className="relative">

        <div className="bg-[#0b4f86] h-[120px] flex items-center justify-center">

          <h1 className="text-white text-[34px] font-bold">
            إدارة برامج المساعدات
          </h1>

        </div>

      </header>

      {/* MAIN */}

      <main className="max-w-[1180px] mx-auto pt-12 pb-16">

        {/* TOP SECTION */}

        <div className="grid grid-cols-12 gap-5 items-start">

          {/* RIGHT CARD */}

          <div className="col-span-8">

            <div className="bg-[#dbe6f0] rounded-[16px] p-7 shadow-sm min-h-[315px]">

              <div className="flex justify-between items-start">

                <div>

                  <span className="text-[#D8A43E] text-[18px]">
                    برنامج جديد
                  </span>

                  <h2 className="text-[34px] font-bold text-black mt-1">
                    {project.title}
                  </h2>

                </div>

                <div className="bg-[#E8B24D]/20 border border-[#E8B24D]/30 text-[#D98B00] text-[13px] px-4 py-1 rounded-full font-bold">
                  {projectStatusLabel}
                </div>

              </div>

              <p className="mt-5 text-[18px] text-black/80 leading-9">
                {project.description}
              </p>

              {/* INFO BOXES */}

              <div className="grid grid-cols-3 gap-5 mt-7">

                <div className="bg-[#C4D7D3] rounded-[14px] h-[95px] shadow-sm flex flex-col justify-center items-center text-center px-3">

                  <span className="text-[12px] text-black/45 mb-1">
                    نوع المساعدة
                  </span>

                  <span className="text-[18px] font-medium leading-6">
                    {project.aid_type}
                  </span>

                </div>

                <div className="bg-[#C4D7D3] rounded-[14px] h-[95px] shadow-sm flex flex-col justify-center items-center text-center">

                  <span className="text-[12px] text-black/45 mb-1">
                    المنطقة المستهدفة
                  </span>

                  <span className="text-[18px] font-medium">
                    {project.region}
                  </span>

                  <span className="text-[17px] font-medium">
                    {project.sub_region}
                  </span>

                </div>

                <div className="bg-[#C4D7D3] rounded-[14px] h-[95px] shadow-sm flex flex-col justify-center items-center">

                  <span className="text-[12px] text-black/45 mb-1">
                    الميزانية المخصصة
                  </span>

                  <span className="text-[22px] font-medium">
                    {project.budget}
                  </span>

                </div>

              </div>

            </div>

          </div>

          {/* LEFT CARD */}

          <div className="col-span-4">

            <div className="bg-[#CDDDDA] rounded-[16px] p-7 h-[315px] shadow-sm flex flex-col justify-between">

              <div>

                <h2 className="text-[22px] leading-snug font-bold text-black mb-4">
                  إرسال تقرير المستفيدين للمندوب
                </h2>

                <p className="text-[16px] text-black/80 leading-8">
                  بمجرد اختيار المستفيدين سيتم إنشاء تقرير مفصل
                  وإرساله للمندوب عبر المحادثة
                </p>

              </div>

              <div className="flex justify-center">

                <button
                  onClick={sendReportToDelegate}
                  className="bg-[#0875d1] hover:bg-[#15a18e] transition-all text-white rounded-xl h-[48px] px-8 text-[15px] flex items-center gap-2 cursor-pointer"
                >
                  توليد التقرير والإرسال

                  <ArrowLeft size={18} />

                </button>

              </div>

            </div>

          </div>

        </div>

        {/* STATS */}

        <div className="flex justify-center gap-6 mt-8">

          {statsCards.map((item, index) => (

            <div
              key={index}
              className="bg-[#D5E0DE] rounded-[14px] h-[72px] w-[230px] overflow-hidden relative shadow-sm"
            >

              <div
                className="absolute right-0 top-0 h-full w-[8px]"
                style={{ backgroundColor: item.color }}
              />

              <div className="h-full px-5 flex flex-col justify-center">

                <span className="text-[12px] text-black/50 mb-1">
                  {item.title}
                </span>

                <span
                  className="text-[22px] font-bold"
                  style={{ color: item.color }}
                >
                  {item.value}
                </span>

              </div>

            </div>

          ))}

        </div>

        {/* TABLE */}

        <div className="mt-10 bg-[#D4E0DE] rounded-[18px] overflow-hidden shadow-sm">

          {/* HEADER */}

          <div className="px-7 py-5 flex items-center justify-between">

            <h3 className="text-[24px] font-bold flex items-center gap-2">

              قائمة المستفيدين

              <span className="text-[13px] text-black/50 font-normal">
                تم تحديد {selectedBeneficiaries.length}
              </span>

            </h3>

            <div className="flex items-center gap-3 text-sm font-bold">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                استلم {deliveredCount}
              </span>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-700">
                لم يستلم {pendingCount}
              </span>
              <span className="rounded-full bg-[#fff3d6] px-3 py-1 text-[#b7791f]">
                تقييمات {feedbackCount} - {averageRating}/5
              </span>
            </div>

            <button
              onClick={() =>
                navigate("/associations/select-beneficiaries")
              }
              className="h-[42px] px-5 rounded-xl border border-[#0b4f86] text-[15px] bg-[#C9D8D5] flex items-center gap-2 cursor-pointer"
            >
              <Filter size={16} />
              تصفية
            </button>

          </div>

          {/* TABLE */}

          <table className="ui-table w-full text-right">

            <thead className="bg-[#79A9A2]/70">

              <tr className="text-[16px] font-bold">

                <th className="py-4 px-6 w-[70px]"></th>

                <th className="py-4">المستفيد</th>

                <th className="py-4">عدد أفراد العائلة</th>

                <th className="py-4">الوضع الصحي للعائلة</th>

                <th className="py-4">مكان السكن</th>

                <th className="py-4">حالة الاستلام</th>

                <th className="py-4">التقييم</th>

              </tr>

            </thead>

            <tbody>

              {paginatedBeneficiaries.map((b) => {

                const isSelected =
                  selectedBeneficiaries.includes(b.id);
                const badge = deliveryBadge(b);

                return (
                  <tr
                    key={b.id}
                    className="border-b border-[#bdd0cc] last:border-none hover:bg-white/10 transition-all"
                  >

                    {/* CHECKBOX */}

                    <td className="py-4 px-6">

                      <button
                        onClick={(e) => {

                          e.stopPropagation();

                          toggleBeneficiary(b.id);
                        }}
                        className={`w-5 h-5 rounded border-2 border-[#0b4f86] flex items-center justify-center cursor-pointer transition ${
                          isSelected
                            ? "bg-[#0b4f86]"
                            : "bg-transparent"
                        }`}
                      >

                        {isSelected && (
                          <Check
                            size={12}
                            className="text-white"
                            strokeWidth={3}
                          />
                        )}

                      </button>

                    </td>

                    {/* BENEFICIARY */}

                    <td
                      className="py-4 cursor-pointer"
                      onClick={() =>
                        navigate(
                          `/associations/beneficiary-profile/${b.id}`
                        )
                      }
                    >

                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-full bg-[#7AA8A2] flex items-center justify-center text-white text-[18px] font-bold">

                          {b.first_name.charAt(0)}

                        </div>

                        <div className="leading-6">

                          <div className="text-[15px] font-medium">
                            {b.first_name}
                          </div>

                          <div className="text-[15px] font-medium">
                            {b.last_name}
                          </div>

                        </div>

                      </div>

                    </td>

                    <td className="text-[15px]">
                      {b.family_members} أفراد
                    </td>

                    <td className="text-[15px] text-[#D88E1F] font-medium">
                      {b.health_status}
                    </td>

                    <td className="text-[15px]">
                      {b.location}
                    </td>

                    <td className="py-4">
                      <div className="flex flex-col items-start gap-1">
                        <span className={`rounded-full px-3 py-1 text-sm font-bold ${badge.className}`}>
                          {badge.label}
                        </span>

                        {b.delivered_at && (
                          <span className="text-xs text-black/50">
                            {new Date(b.delivered_at).toLocaleString('ar')}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4">
                      {b.feedback_submitted ? (
                        <div className="flex flex-col items-start gap-1">
                          <div className="flex items-center gap-1 rounded-full bg-[#fff3d6] px-3 py-1 text-sm font-bold text-[#b7791f]">
                            <Star size={14} className="fill-current" />
                            {b.feedback?.rating}/5
                          </div>

                          {b.feedback?.comment && (
                            <span className="max-w-[220px] text-xs text-black/60">
                              {b.feedback.comment}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="rounded-full bg-white/70 px-3 py-1 text-sm font-bold text-black/50">
                          بانتظار التقييم
                        </span>
                      )}
                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

          {/* PAGINATION */}

          <div className="bg-[#79A9A2]/70 h-[42px] flex items-center justify-center gap-4 text-[13px]">

            {/* PREV */}

            <button
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((prev) => prev - 1)
              }
              className={`cursor-pointer ${
                currentPage === 1
                  ? "opacity-40 cursor-not-allowed"
                  : ""
              }`}
            >

              <ChevronRight size={14} />

            </button>

            {/* PAGE NUMBERS */}

            {[...Array(totalPages)].map((_, index) => {

              const page = index + 1;

              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`cursor-pointer px-2 ${
                    currentPage === page
                      ? "font-bold text-white"
                      : "text-[#0b4f86]/60"
                  }`}
                >
                  {page}
                </button>
              );
            })}

            {/* NEXT */}

            <button
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((prev) => prev + 1)
              }
              className={`cursor-pointer ${
                currentPage === totalPages
                  ? "opacity-40 cursor-not-allowed"
                  : ""
              }`}
            >

              <ChevronLeft size={14} />

            </button>

          </div>

        </div>

        {/* FOOTER */}

        <div className="mt-10 grid grid-cols-2 gap-y-5 rounded-[18px] bg-gradient-to-l from-[#159a63] to-[#0875d1] px-5 py-6 text-center text-white shadow-lg shadow-[#0875d1]/15 sm:grid-cols-4 sm:px-10 sm:py-7">

          <div>

            <div className="mb-1 text-[16px] font-bold text-white">
              المندوب الميداني
            </div>

            <div className="text-[14px] font-semibold text-white/80">
              {project.delegate.name}
            </div>

          </div>

          <div>

            <div className="mb-1 text-[16px] font-bold text-white">
              نقطة التوزيع
            </div>

            <div className="text-[14px] font-semibold text-white/80">
              {project.distribution_point}
            </div>

          </div>

          <div>

            <div className="mb-1 text-[16px] font-bold text-white">
              تاريخ التنفيذ المتوقع
            </div>

            <div className="text-[14px] font-semibold text-white/80">
              {project.execution_date}
            </div>

          </div>

          <div>

            <div className="mb-1 text-[16px] font-bold text-white">
              حالة المسح
            </div>

            <div className="text-[14px] font-semibold text-white/80">
              {project.raw_status === 'completed' ? 'مكتمل' : project.survey_status}
            </div>

          </div>

        </div>

      </main>

      <AdminActionModal
        open={messageModal.open}
        title={messageModal.title}
        description={messageModal.description}
        confirmLabel="حسناً"
        onConfirm={() => setMessageModal({ open: false, title: "", description: "" })}
        onClose={() => setMessageModal({ open: false, title: "", description: "" })}
      />

    </div>
  );
};

export default AidManagement;
