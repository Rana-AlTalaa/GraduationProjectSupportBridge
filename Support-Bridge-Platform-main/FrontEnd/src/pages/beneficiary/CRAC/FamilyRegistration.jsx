import { useEffect, useState } from 'react';
import { ChevronDown, CalendarDays } from 'lucide-react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import UploadZone from '../../../components/beneficiary/UploadZone';
import BeneficiaryDocumentsPanel from '../../../components/common/BeneficiaryDocumentsPanel';
import api from '../../../lib/api';
import { AUTH_STORAGE_KEYS } from '../../../lib/auth';
import {
  DOCUMENT_IMAGE_UPLOAD_OPTIONS,
  fileToDataUrl,
  isCompressibleImage,
  prepareImageUpload,
} from '../../../lib/uploads';

const toArabicNumerals = (value) =>
  String(value).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[digit]);

const memberOrdinal = (value) => {
  const ordinals = {
    1: 'الأول',
    2: 'الثاني',
    3: 'الثالث',
    4: 'الرابع',
    5: 'الخامس',
    6: 'السادس',
    7: 'السابع',
    8: 'الثامن',
    9: 'التاسع',
    10: 'العاشر',
  };

  return ordinals[value] || toArabicNumerals(value);
};

const FamilyRegistration = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: memberId } = useParams();
  const [searchParams] = useSearchParams();
  const requestedMemberNumber = Number(
    location.state?.memberNumber || searchParams.get('member') || 1
  );
  const memberNumber = Number.isFinite(requestedMemberNumber) && requestedMemberNumber > 0
    ? requestedMemberNumber
    : 1;

  // =========================
  // Dynamic Form State
  // =========================
  const [formData, setFormData] = useState({
    nationalId: '',
    email: '',
    gender: '',
    firstName: '',
    secondName: '',
    thirdName: '',
    familyName: '',
    birthDate: '',
    phone: '',
    alternativePhone: '',
    relationship: '',
    hasChronicDisease: '',
    diseaseType: '',
    hasDisability: '',
    disabilityType: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(Boolean(memberId));
  const [documents, setDocuments] = useState([]);
  const [deletingDocumentId, setDeletingDocumentId] = useState(null);
  const [familySummary, setFamilySummary] = useState({
    declared_family_size: 1,
    registered_family_members_count: 0,
    registered_household_size: 1,
    allowed_additional_members: 0,
    remaining_member_slots: 0,
    can_add_more_members: true,
  });
  const isAuthenticated = Boolean(localStorage.getItem(AUTH_STORAGE_KEYS.token));

  // =========================
  // Select Options
  // =========================
  const genderOptions = ['ذكر', 'أنثى'];

  const relationshipOptions = [
    'ابن',
    'إبنة',
    'أب',
    'أم',
    'زوج',
    'زوجة',
    'أخ',
    'أخت',
    'أخرى',
  ];

  const diseaseOptions = [
    'سكري',
    'ضغط',
    'قلب',
    'سرطان',
    'فشل كلوي',
  ];

  const disabilityOptions = [
    'حركية',
    'حسية',
    'ذهنية',
    'نفسية',
  ];

  useEffect(() => {
    if (!memberId) {
      return;
    }

    const fetchMember = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/family-members/${memberId}`);
        const member = response.data;
        const nameParts = (member.full_name || '').split(' ');

        setFormData({
          nationalId: member.national_id || member.identity_number || '',
          email: member.email || '',
          gender: member.gender === 'female' ? 'أنثى' : member.gender === 'male' ? 'ذكر' : member.gender || '',
          firstName: nameParts[0] || '',
          secondName: nameParts[1] || '',
          thirdName: nameParts[2] || '',
          familyName: nameParts.slice(3).join(' ') || '',
          birthDate: member.date_of_birth || member.birth_date || '',
          phone: member.phone || '',
          alternativePhone: member.alternative_phone || '',
          relationship: member.relation || '',
          hasChronicDisease: member.has_chronic_disease ? 'yes' : 'no',
          diseaseType: member.disease_type || '',
          hasDisability: member.has_disability ? 'yes' : 'no',
          disabilityType: member.disability_type || '',
        });
      } catch (error) {
        console.log(error);
        setSubmitError('تعذر تحميل بيانات الفرد');
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [memberId]);

  useEffect(() => {
    if (!memberId || !isAuthenticated) {
      return;
    }

    const fetchDocuments = async () => {
      try {
        const response = await api.get('/beneficiary/documents');

        setDocuments(
          (response.data.documents || []).filter((document) =>
            String(document.family_member_id) === String(memberId)
          )
        );
      } catch (error) {
        console.log(error);
      }
    };

    fetchDocuments();
  }, [isAuthenticated, memberId]);

  useEffect(() => {
    if (!isAuthenticated || memberId) {
      return;
    }

    const fetchFamilySummary = async () => {
      try {
        const response = await api.get('/family-members');
        setFamilySummary(response.data.profile || {});
      } catch (error) {
        console.log(error);
      }
    };

    fetchFamilySummary();
  }, [isAuthenticated, memberId]);

  // =========================
  // Handle Input Change
  // =========================
  const handleChange = (e) => {
    const { name, value } = e.target;
    let nextValue = value;

    if (['nationalId', 'phone', 'alternativePhone'].includes(name)) {
      nextValue = value.replace(/\D/g, '');
    }

    setFormData((prev) => ({
      ...prev,
      [name]: nextValue,
      ...(name === 'hasChronicDisease' && nextValue === 'no' ? { diseaseType: '' } : {}),
      ...(name === 'hasDisability' && nextValue === 'no' ? { disabilityType: '' } : {}),
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: '',
      ...(name === 'hasChronicDisease' ? { diseaseType: '' } : {}),
      ...(name === 'hasDisability' ? { disabilityType: '' } : {}),
    }));
    setSubmitError('');
  };

  const validateForm = () => {
    const nextErrors = {};
    const namePattern = /^[\p{L}\s'-]{2,50}$/u;
    const phonePattern = /^05\d{8}$|^\d{8,15}$/;
    const today = new Date();
    const birthDate = formData.birthDate ? new Date(formData.birthDate) : null;

    if (!/^\d{9}$/.test(formData.nationalId)) {
      nextErrors.nationalId = 'رقم الهوية يجب أن يتكون من ٩ أرقام';
    }

    if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
      nextErrors.email = 'أدخل بريدًا إلكترونيًا صحيحًا';
    }

    if (!formData.gender) {
      nextErrors.gender = 'اختر الجنس';
    }

    [
      ['firstName', 'الاسم الأول'],
      ['secondName', 'الاسم الثاني'],
      ['thirdName', 'الاسم الثالث'],
      ['familyName', 'العائلة'],
    ].forEach(([field, label]) => {
      if (!namePattern.test(formData[field].trim())) {
        nextErrors[field] = `${label} يجب أن يحتوي على أحرف فقط`;
      }
    });

    if (!formData.birthDate) {
      nextErrors.birthDate = 'تاريخ الميلاد مطلوب';
    } else if (Number.isNaN(birthDate?.getTime()) || birthDate > today) {
      nextErrors.birthDate = 'تاريخ الميلاد غير صحيح';
    }

    if (formData.phone && !phonePattern.test(formData.phone)) {
      nextErrors.phone = 'رقم الجوال غير صحيح';
    }

    if (
      formData.alternativePhone &&
      (
        !phonePattern.test(formData.alternativePhone)
        || (formData.phone && formData.alternativePhone === formData.phone)
      )
    ) {
      nextErrors.alternativePhone = 'رقم الجوال البديل غير صحيح';
    }

    if (!formData.relationship) {
      nextErrors.relationship = 'اختر درجة القرابة';
    }

    if (!formData.hasChronicDisease) {
      nextErrors.hasChronicDisease = 'اختر نعم أو لا';
    }

    if (formData.hasChronicDisease === 'yes' && !formData.diseaseType) {
      nextErrors.diseaseType = 'اختر نوع المرض';
    }

    if (!formData.hasDisability) {
      nextErrors.hasDisability = 'اختر نعم أو لا';
    }

    if (formData.hasDisability === 'yes' && !formData.disabilityType) {
      nextErrors.disabilityType = 'اختر نوع الإعاقة';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const inputClass = (field) =>
    `w-full bg-white border rounded-xl px-4 py-3 text-right outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] ${
      errors[field] ? 'border-red-500' : 'border-gray-300 focus:border-[#24A996]'
    }`;

  const selectClass = (field) =>
    `w-full bg-white border rounded-xl px-4 py-3 text-right appearance-none outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] ${
      errors[field] ? 'border-red-500' : 'border-gray-300 focus:border-[#24A996]'
    }`;

  const renderError = (field) =>
    errors[field] ? (
      <p className="text-red-600 text-xs mt-1 text-right">{errors[field]}</p>
    ) : null;

  // =========================
  // Submit Form
  // =========================
  const serverPayload = () => ({
    full_name: [
      formData.firstName,
      formData.secondName,
      formData.thirdName,
      formData.familyName,
    ].filter(Boolean).join(' '),
    national_id: formData.nationalId,
    email: formData.email.trim() || null,
    gender: formData.gender,
    date_of_birth: formData.birthDate,
    phone: formData.phone.trim() || null,
    alternative_phone: formData.alternativePhone || null,
    relation: formData.relationship,
    has_chronic_disease: formData.hasChronicDisease === 'yes',
    disease_type: formData.hasChronicDisease === 'yes' ? formData.diseaseType : null,
    has_disability: formData.hasDisability === 'yes',
    disability_type: formData.hasDisability === 'yes' ? formData.disabilityType : null,
    status: 'complete',
  });

  const createBlocked = isAuthenticated && !memberId && !familySummary.can_add_more_members;

  const handleSubmit = async () => {
    if (createBlocked) {
      setSubmitError('تم الوصول إلى الحد الأقصى لعدد أفراد الأسرة المسجلين.');
      return;
    }

    if (!validateForm()) {
      setSubmitError('يرجى تصحيح الحقول المحددة قبل المتابعة');
      return;
    }

    try {
      if (memberId) {
        await api.put(`/family-members/${memberId}`, serverPayload());
        await attachVisibleDocumentsToMember();
        navigate(`/beneficiary/family-member/${memberId}`);
        return;
      }

      if (isAuthenticated) {
        const response = await api.post('/family-members', serverPayload());
        navigate('/beneficiary/upload-documents-member', {
          state: {
            memberId: response.data.id,
            memberName: response.data.full_name,
            memberNumber,
          },
        });
        return;
      }

      const savedMembers = JSON.parse(
        sessionStorage.getItem('support_bridge_family_members') || '[]'
      );

      sessionStorage.setItem(
        'support_bridge_family_members',
        JSON.stringify([
          ...savedMembers,
          {
            ...formData,
            memberNumber,
          },
        ])
      );

      navigate('/beneficiary/upload-documents-member', {
        state: {
          memberNumber,
        },
      });

    } catch (error) {
      console.log('ERROR :', error);
      const validationErrors = error.response?.data?.errors;

      if (validationErrors) {
        setSubmitError(Object.values(validationErrors).flat()[0]);
        return;
      }

      if (!error.response && error.message) {
        setSubmitError(error.message);
        return;
      }

      setSubmitError('حدث خطأ أثناء حفظ بيانات الفرد');
    }
  };

  const attachVisibleDocumentsToMember = async () => {
    if (!memberId || documents.length === 0) {
      return;
    }

    const updates = documents
      .filter((document) =>
        document.id && (
          document.needs_member_attach ||
          String(document.family_member_id) !== String(memberId)
        )
      )
      .map((document) =>
        api.patch(`/beneficiary/documents/${document.id}`, {
          family_member_id: memberId,
          type: 'family_member_identity_document',
        })
      );

    try {
      await Promise.all(updates);
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('تعذر ربط المستند بالفرد. يرجى تحديث الصفحة ثم إعادة رفع المستند.');
      }

      throw error;
    }
  };

  const attachUploadedDocumentToMember = async (document) => {
    if (!document?.id || String(document.family_member_id) === String(memberId)) {
      return document;
    }

    const response = await api.patch(`/beneficiary/documents/${document.id}`, {
      family_member_id: memberId,
      type: 'family_member_identity_document',
    });

    return response.data;
  };

  const handleUploadDocument = async (file) => {
    if (!memberId || !file) return;

    let uploadFile = file;

    if (isCompressibleImage(file)) {
      try {
        uploadFile = await prepareImageUpload(file, DOCUMENT_IMAGE_UPLOAD_OPTIONS);
      } catch (error) {
        console.warn('Image compression failed:', error);

        if (file.size > DOCUMENT_IMAGE_UPLOAD_OPTIONS.targetBytes) {
          throw new Error('تعذر ضغط الصورة. يرجى اختيار صورة أصغر أو إعادة تصويرها بجودة أقل.');
        }
      }

      const imageData = await fileToDataUrl(uploadFile);

      if (imageData.length > 4 * 1024 * 1024) {
        throw new Error('حجم الصورة بعد المعالجة كبير جداً. يرجى اختيار صورة أصغر.');
      }

      const response = await api.post('/beneficiary/documents', {
        file_data: imageData,
        file_name: uploadFile.name,
        type: 'family_member_identity_document',
        family_member_id: memberId,
      });
      const savedDocument = await attachUploadedDocumentToMember(response.data);

      setDocuments((current) => [
        {
          ...savedDocument,
          family_member_id: savedDocument.family_member_id ?? Number(memberId),
          owner_type: 'family_member',
        },
        ...current,
      ]);
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('type', 'family_member_identity_document');
    formData.append('family_member_id', memberId);

    const response = await api.post('/beneficiary/documents', formData);
    const savedDocument = await attachUploadedDocumentToMember(response.data);

    setDocuments((current) => [
      {
        ...savedDocument,
        family_member_id: savedDocument.family_member_id ?? Number(memberId),
        owner_type: 'family_member',
      },
      ...current,
    ]);
  };

  const handleDeleteDocument = async (documentId) => {
    try {
      setDeletingDocumentId(documentId);
      await api.delete(`/beneficiary/documents/${documentId}`);
      setDocuments((current) => current.filter((document) => document.id !== documentId));
    } catch (error) {
      console.log(error);
      setSubmitError('تعذر حذف المستند');
    } finally {
      setDeletingDocumentId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#005c4b] text-xl font-bold" dir="rtl">
        جاري تحميل بيانات الفرد...
      </div>
    );
  }

  return (
    <div className="bg-[#f1f5f4] min-h-screen flex flex-col" dir="rtl">

      {/* Header */}
      <div className="bg-[#005c4b] text-white py-10 px-4 text-center">

        <h1 className="text-3xl font-bold mb-2">
          {memberId ? 'تعديل بيانات الفرد' : 'تسجيل أفراد الأسرة'}
        </h1>

        <p className="text-sm opacity-90">
          يرجى إدخال المعلومات المطلوبة بدقة
        </p>

      </div>

      <main className="max-w-5xl mx-auto px-4 py-10 w-full">

        {/* Form Card */}
        <section className="bg-white rounded-2xl shadow-md overflow-hidden">

          {/* Strip */}
          <div className="bg-[#24A996]/50 px-6 py-3">

            <h2 className="text-white font-bold text-sm text-right">
              الفرد {memberOrdinal(memberNumber)}
            </h2>

          </div>

          {submitError && (
            <div className="mx-6 mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 text-right">
              {submitError}
            </div>
          )}

          {isAuthenticated && !memberId && (
            <div className={`mx-6 mt-5 rounded-xl px-4 py-3 text-sm text-right ${
              createBlocked
                ? 'border border-amber-200 bg-amber-50 text-amber-800'
                : 'border border-[#A8D1CD] bg-[#E6F2F1] text-[#005c4b]'
            }`}>
              {`عدد الأسرة الكلي: ${familySummary.declared_family_size}. تمت إضافة ${familySummary.registered_family_members_count} من أصل ${familySummary.allowed_additional_members} أفراد إضافيين. المتبقي ${familySummary.remaining_member_slots}.`}
            </div>
          )}

          {/* Content */}
          <div className="p-6 space-y-5">

            {/* Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* National ID */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  رقم الهوية
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  name="nationalId"
                  value={formData.nationalId}
                  onChange={handleChange}
                  maxLength={9}
                  className={inputClass('nationalId')}
                />
                {renderError('nationalId')}

              </div>

              {/* Email */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  الإيميل <span className="text-gray-500">(اختياري)</span>
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass('email')}
                />
                {renderError('email')}

              </div>

              {/* Gender */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  الجنس
                </label>

                <div className="relative">

                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={selectClass('gender')}
                  >

                    <option value=""></option>

                    {genderOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}

                  </select>

                  <ChevronDown
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  />

                </div>
                {renderError('gender')}

              </div>

            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

              {[
                {
                  label: 'الاسم الأول',
                  name: 'firstName',
                },
                {
                  label: 'الاسم الثاني',
                  name: 'secondName',
                },
                {
                  label: 'الاسم الثالث',
                  name: 'thirdName',
                },
                {
                  label: 'العائلة',
                  name: 'familyName',
                },
              ].map((item) => (

                <div key={item.name}>

                  <label className="block text-sm mb-2 text-right">
                    {item.label}
                  </label>

                  <input
                    type="text"
                    name={item.name}
                    value={formData[item.name]}
                    onChange={handleChange}
                    className={inputClass(item.name)}
                  />
                  {renderError(item.name)}

                </div>

              ))}

            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

              {/* Birth Date */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  تاريخ الميلاد
                </label>

                <div className="relative">

                  <input
                    type="date"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleChange}
                    max={new Date().toISOString().slice(0, 10)}
                    className={inputClass('birthDate')}
                  />

                  <CalendarDays
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  />

                </div>
                {renderError('birthDate')}

              </div>

              {/* Phone */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  رقم الجوال <span className="text-gray-500">(اختياري)</span>
                </label>

                <input
                  type="tel"
                  inputMode="numeric"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength={15}
                  className={inputClass('phone')}
                />
                {renderError('phone')}

              </div>

              {/* Alternative Phone */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  رقم جوال بديل
                </label>

                <input
                  type="tel"
                  inputMode="numeric"
                  name="alternativePhone"
                  value={formData.alternativePhone}
                  onChange={handleChange}
                  maxLength={15}
                  className={inputClass('alternativePhone')}
                />
                {renderError('alternativePhone')}

              </div>

              {/* Relationship */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  درجة القرابة
                </label>

                <div className="relative">

                  <select
                    name="relationship"
                    value={formData.relationship}
                    onChange={handleChange}
                    className={selectClass('relationship')}
                  >

                    <option value=""></option>

                    {relationshipOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}

                  </select>

                  <ChevronDown
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  />

                </div>
                {renderError('relationship')}

              </div>

            </div>

            {/* Row 4 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

              {/* Chronic Disease */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  هل تعاني من مرض مزمن؟
                </label>

                <div className="relative">

                  <select
                    name="hasChronicDisease"
                    value={formData.hasChronicDisease}
                    onChange={handleChange}
                    className={selectClass('hasChronicDisease')}
                  >

                    <option value=""></option>
                    <option value="yes">نعم</option>
                    <option value="no">لا</option>

                  </select>

                  <ChevronDown
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  />

                </div>
                {renderError('hasChronicDisease')}

              </div>

              {/* Disease Type */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  نوع المرض
                </label>

                <div className="relative">

                  <select
                    name="diseaseType"
                    value={formData.diseaseType}
                    onChange={handleChange}
                    disabled={formData.hasChronicDisease !== 'yes'}
                    className={`${selectClass('diseaseType')} disabled:bg-gray-100 disabled:text-gray-400`}
                  >

                    <option value=""></option>

                    {diseaseOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}

                  </select>

                  <ChevronDown
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  />

                </div>
                {renderError('diseaseType')}

              </div>

              {/* Disability */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  هل تعاني من إعاقة؟
                </label>

                <div className="relative">

                  <select
                    name="hasDisability"
                    value={formData.hasDisability}
                    onChange={handleChange}
                    className={selectClass('hasDisability')}
                  >

                    <option value=""></option>
                    <option value="yes">نعم</option>
                    <option value="no">لا</option>

                  </select>

                  <ChevronDown
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  />

                </div>
                {renderError('hasDisability')}

              </div>

              {/* Disability Type */}
              <div>

                <label className="block text-sm mb-2 text-right">
                  نوع الإعاقة
                </label>

                <div className="relative">

                  <select
                    name="disabilityType"
                    value={formData.disabilityType}
                    onChange={handleChange}
                    disabled={formData.hasDisability !== 'yes'}
                    className={`${selectClass('disabilityType')} disabled:bg-gray-100 disabled:text-gray-400`}
                  >

                    <option value=""></option>

                    {disabilityOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}

                  </select>

                  <ChevronDown
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  />

                </div>
                {renderError('disabilityType')}

              </div>

            </div>

          </div>

        </section>

        {memberId && (
          <section className="mt-6 bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="bg-[#24A996]/50 px-6 py-3">
              <h2 className="text-white font-bold text-sm text-right">
                مستندات الفرد
              </h2>
            </div>

            <div className="p-6 space-y-6">
              <UploadZone onUpload={handleUploadDocument} />

              <BeneficiaryDocumentsPanel
                documents={documents}
                title="المستندات الحالية"
                showDeleteActions
                deletingDocumentId={deletingDocumentId}
                onDelete={handleDeleteDocument}
              />
            </div>
          </section>
        )}

        {/* Buttons */}
        <div className="flex justify-center gap-4 mt-6">

          <button
            onClick={handleSubmit}
            disabled={createBlocked}
            className={`text-white text-sm font-bold py-3 px-10 rounded-xl transition ${
              createBlocked
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-[#24A996] hover:bg-[#1f9485]'
            }`}
          >
            {memberId ? 'حفظ التعديلات' : isAuthenticated ? 'حفظ الفرد' : 'رفع مستندات الفرد'}
          </button>

          <button
            onClick={() => navigate(-1)}
            className="border border-[#24A996] text-[#24A996] hover:bg-[#e6f5f2] text-sm font-bold py-3 px-10 rounded-xl transition"
          >
            السابق
          </button>

        </div>

      </main>

    </div>
  );
};

export default FamilyRegistration;
