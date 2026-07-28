import React, { useEffect, useState } from 'react';
import {
  MapPin,
  ArrowLeft,
  Users,
  Save,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../../lib/api';
import GazaLocationSelect from '../../components/common/GazaLocationSelect';

const SELECTED_BENEFICIARIES_KEY = 'support_bridge_project_selected_beneficiaries';
const PROJECT_DRAFT_KEY = 'support_bridge_project_form_draft';
const WAITING_PROJECT_KEY = 'support_bridge_waiting_project';

const CreateProjectPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const draftKey = `${PROJECT_DRAFT_KEY}_${id || 'new'}`;

  /*
  |--------------------------------------------------------------------------
  | STATES
  |--------------------------------------------------------------------------
  */

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [delegates, setDelegates] = useState([]);

  const [selectedDelegate, setSelectedDelegate] = useState(null);

  const [selectedBeneficiaries, setSelectedBeneficiaries] = useState([]);

  const [formData, setFormData] = useState({
    project_name: '',
    project_code: '',
    target_region: '',
    description: '',
    delegate_id: '',
    type: '',
    distribution_quantity: '1',
  });

  /*
  |--------------------------------------------------------------------------
  | GET DELEGATES + BENEFICIARIES
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    fetchDelegates();
    loadDraft();
    loadSelectedBeneficiaries();
    // Reload only when switching between new/edit routes; other dependencies would overwrite the draft.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (
      isEditing
      && !sessionStorage.getItem(draftKey)
      && !location.state?.selectedBeneficiaries
    ) {
      fetchProject();
    }
    // Fetch once per project id when no local draft or returned selection exists.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!formData.delegate_id) {
      setSelectedDelegate(null);
      return;
    }

    const delegate = delegates.find((item) => String(item.id) === String(formData.delegate_id));
    if (delegate) {
      setSelectedDelegate(delegate);
    }
  }, [delegates, formData.delegate_id]);

  const fetchDelegates = async () => {
    try {
      const res = await api.get('/representatives');

      setDelegates(res.data.data.map((representative) => ({
        id: representative.id,
        full_name: representative.user.name,
        city: representative.region || 'غير محدد',
        avatar_url: representative.user?.avatar_url || '',
      })));
    } catch {
      setDelegates([]);
    }
  };

  const fetchProject = async () => {
    try {
      const res = await api.get(`/aid-projects/${id}`);
      const project = res.data;

      setFormData({
        project_name: project.name || '',
        project_code: project.code || '',
        target_region: project.target_region || '',
        description: project.description || '',
        delegate_id: project.representative_id || '',
        type: project.type || '',
        distribution_quantity: String(project.distribution_quantity || 1),
      });

      const rows = (project.assignments || [])
        .map((assignment) => assignment.beneficiary)
        .filter(Boolean)
        .map((beneficiary) => ({
          id: beneficiary.id,
          name: beneficiary.full_name,
          region: beneficiary.geographic_location,
          details:
            `${beneficiary.humanitarian_condition} - ${beneficiary.address} - عدد أفراد العائلة (${beneficiary.family_size})`,
        }));

      setSelectedBeneficiaries(rows);
      sessionStorage.setItem(SELECTED_BENEFICIARIES_KEY, JSON.stringify(rows));
    } catch (error) {
      setFormError(error.response?.data?.message || 'تعذر تحميل بيانات المشروع');
    }
  };

  const loadDraft = () => {
    const stored = sessionStorage.getItem(draftKey);

    if (stored) {
      try {
        setFormData((current) => ({
          ...current,
          ...JSON.parse(stored),
        }));
      } catch {
        sessionStorage.removeItem(draftKey);
      }
    }
  };

  const loadSelectedBeneficiaries = () => {
    if (location.state?.selectedBeneficiaries) {
      setSelectedBeneficiaries(location.state.selectedBeneficiaries);
      return;
    }

    const stored = sessionStorage.getItem(SELECTED_BENEFICIARIES_KEY);

    if (stored) {
      try {
        setSelectedBeneficiaries(JSON.parse(stored));
      } catch {
        sessionStorage.removeItem(SELECTED_BENEFICIARIES_KEY);
      }
    }
  };

  /*
  |--------------------------------------------------------------------------
  | HANDLE INPUT
  |--------------------------------------------------------------------------
  */

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | SELECT DELEGATE
  |--------------------------------------------------------------------------
  */

  const handleSelectDelegate = (delegate) => {
    setSelectedDelegate(delegate);

    setFormData((prev) => ({
      ...prev,
      delegate_id: delegate.id,
    }));
  };

  const saveDraft = () => {
    sessionStorage.setItem(draftKey, JSON.stringify(formData));
  };

  /*
  |--------------------------------------------------------------------------
  | SAVE PROJECT
  |--------------------------------------------------------------------------
  */

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setFormError('');
      setSuccessMessage('');

      /*
      |--------------------------------------------------------------------------
      | VALIDATION
      |--------------------------------------------------------------------------
      */

      if (
        !formData.project_name ||
        !formData.project_code ||
        !formData.target_region ||
        !formData.description ||
        !formData.delegate_id ||
        !formData.type ||
        !formData.distribution_quantity
      ) {
        setFormError('الرجاء تعبئة جميع الحقول المطلوبة');
        return;
      }

      const distributionQuantity = Number(formData.distribution_quantity);

      if (!Number.isInteger(distributionQuantity) || distributionQuantity < 1) {
        setFormError('كمية التوزيع يجب أن تكون رقما صحيحا أكبر من صفر');
        return;
      }

      /*
      |--------------------------------------------------------------------------
      | DATA TO BACKEND
      |--------------------------------------------------------------------------
      */

      const payload = {
        ...formData,

        beneficiaries: selectedBeneficiaries.map((b) => b.id),
      };

      /*
      |--------------------------------------------------------------------------
      | API
      |--------------------------------------------------------------------------
      */

      const requestPayload = {
        name: payload.project_name,
        code: payload.project_code,
        type: payload.type,
        description: payload.description,
        target_region: payload.target_region,
        representative_id: payload.delegate_id,
        distribution_quantity: distributionQuantity,
        beneficiary_ids: payload.beneficiaries,
      };

      const response = isEditing
        ? await api.put(`/aid-projects/${id}`, requestPayload)
        : await api.post('/aid-projects', requestPayload);
      const savedProject = response.data || {};
      const waitingProject = {
        projectId: savedProject.id || id || null,
        projectName: savedProject.name || requestPayload.name,
        delegateName:
          selectedDelegate?.full_name
          || savedProject.representative?.user?.name
          || '',
      };

      sessionStorage.removeItem(SELECTED_BENEFICIARIES_KEY);
      sessionStorage.removeItem(draftKey);
      setSuccessMessage(isEditing ? 'تم تحديث المشروع بنجاح' : 'تم حفظ المشروع بنجاح');

      if (isEditing) {
        navigate(`/associations/project/${id}`);
        return;
      }

      sessionStorage.setItem(WAITING_PROJECT_KEY, JSON.stringify(waitingProject));
      navigate('/associations/waiting-delegate', {
        state: waitingProject,
      });
    } catch (error) {
      setFormError(error.response?.data?.message || 'حدث خطأ أثناء حفظ المشروع');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#f3f5f4] flex flex-col"
      dir="rtl"
    >
      {/* Header */}

      <header className="bg-[#0b4f86] text-white py-8 md:py-10 relative">

        <button
          onClick={() => navigate(-1)}
          className="absolute right-4 top-4 hover:opacity-70 transition"
        >
          <ArrowLeft size={24} />
        </button>

        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold">
            {isEditing ? 'تعديل مشروع المساعدة' : 'إنشاء مساعدة جديدة'}
          </h1>
        </div>

      </header>

      {/* MAIN */}

      <main className="flex-grow max-w-6xl mx-auto w-full p-4 md:p-8">

        {/* TITLE */}

        <div className="mb-6 text-right">
          <h2 className="text-2xl font-bold text-[#0b4f86] mb-2">
            {isEditing ? 'تعديل بيانات مشروع المساعدة' : 'إنشاء مشروع مساعدة جديد'}
          </h2>

          <p className="text-gray-500 text-sm">
            ادخل تفاصيل المشروع الجديد لبدء عملية التنفيذ
          </p>
          {formError && (
            <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {formError}
            </div>
          )}
          {successMessage && (
            <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {successMessage}
            </div>
          )}
        </div>

        {/* CARD */}

        <div className="bg-[#eaf2f9] rounded-3xl overflow-hidden shadow-sm">

          {/* TOP LINE */}

          <div
            className="h-1"
            style={{
              background:
                'linear-gradient(to right,#eaf2f9,#0875d1,#eaf2f9)',
            }}
          />

          {/* FORM */}

          <div className="p-6 md:p-10">

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

              {/* RIGHT */}

              <div className="space-y-6">

                {/* PROJECT NAME */}

                <div>
                  <label className="block mb-2 font-bold text-gray-700">
                    اسم المشروع
                  </label>

                  <input
                    type="text"
                    name="project_name"
                    value={formData.project_name}
                    onChange={handleChange}
                    className="w-full h-12 rounded-xl border border-gray-300 px-4 bg-white focus:ring-2 focus:ring-[#0875d1] outline-none"
                  />
                </div>

                {/* PROJECT CODE */}

                <div>
                  <label className="block mb-2 font-bold text-gray-700">
                    كود المشروع
                  </label>

                  <input
                    type="text"
                    name="project_code"
                    value={formData.project_code}
                    onChange={handleChange}
                    className="w-full h-12 rounded-xl border border-gray-300 px-4 bg-white focus:ring-2 focus:ring-[#0875d1] outline-none"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-bold text-gray-700">
                    نوع المساعدة
                  </label>

                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full h-12 rounded-xl border border-gray-300 px-4 bg-white focus:ring-2 focus:ring-[#0875d1] outline-none"
                  >
                    <option value="">اختر النوع</option>
                    <option value="food">غذائية</option>
                    <option value="cash">نقدية</option>
                    <option value="medical">طبية</option>
                    <option value="shelter">إيواء</option>
                    <option value="general">عامة</option>
                  </select>
                </div>

                {/* DELEGATE */}

               
<div>
  <label className="block mb-2 font-bold text-gray-700">
    اختيار المندوب المسؤول
  </label>

  <div className="flex items-center gap-3">

    
    <button
      type="button"
      onClick={() => document.getElementById('delegate-list')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
      className="bg-[#0875d1] hover:bg-[#0875d1] transition text-white px-5 py-2 rounded-lg font-bold text-sm"
    >
      تحديد
    </button>

    
    {selectedDelegate ? (
      <div className="bg-[#d7ece8] px-4 py-2 rounded-xl flex items-center gap-2">
        <div className="w-10 h-10 rounded-full overflow-hidden bg-[#1769aa] text-white flex items-center justify-center text-sm font-bold shrink-0">
          {selectedDelegate.avatar_url ? (
            <img
              src={selectedDelegate.avatar_url}
              alt={selectedDelegate.full_name}
              className="w-full h-full object-cover"
            />
          ) : (
            selectedDelegate.full_name?.charAt(0) || 'م'
          )}
        </div>

        <CheckCircle2
          size={18}
          className="text-green-600"
        />

        <div className="text-right">

          <p className="text-sm font-bold text-[#0b4f86]">
            {selectedDelegate.full_name}
          </p>

          <p className="text-xs text-gray-500">
            {selectedDelegate.city}
          </p>

        </div>

      </div>
    ) : (
      <span className="text-sm text-gray-400">
        لم يتم اختيار مندوب
      </span>
    )}

  </div>

  <div id="delegate-list" className="mt-3 bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden">
    {delegates.length === 0 && (
      <div className="p-3 text-center text-sm text-gray-400">
        لا توجد بيانات مناديب متاحة
      </div>
    )}

    {delegates.map((delegate) => (
      <button
        key={delegate.id}
        type="button"
        onClick={() => handleSelectDelegate(delegate)}
        className={`w-full p-3 flex items-center justify-between text-right hover:bg-[#eef8f6] ${
          selectedDelegate?.id === delegate.id ? 'bg-[#d7ece8]' : ''
        }`}
      >
        <span className="text-xs text-gray-500">{delegate.city}</span>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-[#1769aa] text-white flex items-center justify-center text-sm font-bold shrink-0">
            {delegate.avatar_url ? (
              <img
                src={delegate.avatar_url}
                alt={delegate.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              delegate.full_name?.charAt(0) || 'م'
            )}
          </div>

          <span className="text-sm font-bold text-[#0b4f86]">{delegate.full_name}</span>
        </div>
      </button>
    ))}
  </div>
</div>

                {/* BENEFICIARIES */}

                <div>

                  <div className="flex items-center justify-between mb-3">


                    <button
                      onClick={() => {
                        saveDraft();
                        navigate('/associations/select-beneficiaries', {
                          state: {
                            returnTo: isEditing
                              ? `/associations/project/${id}/edit`
                              : '/associations/create-project',
                          },
                        });
                      }}
                      className="bg-[#0875d1] hover:bg-[#0875d1] transition text-white text-sm px-4 py-2 rounded-lg font-bold"
                    >
                      تحديد المستفيدين
                    </button>

                  </div>

                  {/* LIST */}

                  <div className="bg-white rounded-2xl border border-gray-200 max-h-52 overflow-y-auto">

                    {selectedBeneficiaries.length > 0 ? (
                      selectedBeneficiaries.map((beneficiary) => (
                        <div
                          key={beneficiary.id}
                          className="p-4 border-b border-gray-100 flex items-center justify-between"
                        >
                          <div>

                            <p className="font-bold text-sm text-gray-800">
                              {beneficiary.name}
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                              {beneficiary.region}
                            </p>

                          </div>

                          <Users
                            size={18}
                            className="text-[#0875d1]"
                          />

                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-center text-sm text-gray-400">
                        لم يتم اختيار مستفيدين بعد
                      </div>
                    )}

                  </div>

                </div>

              </div>

              {/* LEFT */}

              <div className="space-y-6">

                {/* REGION */}

                <div>

                  <label className="block mb-2 font-bold text-gray-700">
                    المنطقة المستهدفة
                  </label>

                  <div className="relative">

                    <GazaLocationSelect
                      name="target_region"
                      value={formData.target_region}
                      onChange={handleChange}
                      placeholder="اختر المنطقة المستهدفة"
                      className="h-12 w-full rounded-xl border border-gray-300 bg-white px-4 outline-none focus:ring-2 focus:ring-[#0875d1]"
                    />

                    <MapPin
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0875d1]"
                    />

                  </div>

                </div>

                <div>
                  <label className="block mb-2 font-bold text-gray-700">
                    كمية التوزيع لكل مستفيد
                  </label>

                  <input
                    type="number"
                    name="distribution_quantity"
                    min="1"
                    step="1"
                    value={formData.distribution_quantity}
                    onChange={handleChange}
                    className="w-full h-12 rounded-xl border border-gray-300 px-4 bg-white focus:ring-2 focus:ring-[#0875d1] outline-none"
                  />
                </div>

                {/* DESCRIPTION */}

                <div>

                  <label className="block mb-2 font-bold text-gray-700">
                    وصف المشروع
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full min-h-[220px] rounded-2xl border border-gray-300 px-4 py-4 bg-white resize-none focus:ring-2 focus:ring-[#0875d1] outline-none"
                  />

                </div>

              </div>

            </div>

            {/* BUTTON */}

            <div className="flex justify-center pt-10">

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-[#0875d1] hover:bg-[#0875d1] transition text-white px-10 py-3 rounded-full font-bold flex items-center gap-3 disabled:opacity-60"
              >

                {loading ? (
                  <Loader2
                    size={20}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={20} />
                )}

                {loading
                  ? 'جاري الحفظ...'
                  : isEditing
                    ? 'حفظ التعديلات'
                    : 'حفظ ومتابعة إدارة البرامج'}

              </button>

            </div>

          </div>

        </div>

      </main>

      {/* FOOTER */}

    
    </div>
  );
};

export default CreateProjectPage;
