import { useEffect, useState } from 'react';
import DocumentList from '../../../components/beneficiary/DocumentList';
import UploadZone from '../../../components/beneficiary/UploadZone';
import { useLocation, useNavigate } from 'react-router-dom';
import { getSession } from '../../../lib/auth';
import api from '../../../lib/api';
import {
  DOCUMENT_IMAGE_UPLOAD_OPTIONS,
  fileToDataUrl,
  isCompressibleImage,
  prepareImageUpload,
} from '../../../lib/uploads';

const UploadDocuments = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = getSession();
  const currentMemberNumber = Number(location.state?.memberNumber || 1);
  const memberId = location.state?.memberId || null;
  const memberName = location.state?.memberName || '';

  const [requiredDocs] = useState([
    { id: 1, title: 'الهوية الفلسطينية (إجباري)' },
    { id: 2, title: 'جواز السفر (اختياري)' },
    { id: 3, title: 'شهادة الميلاد' },
  ]);

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [familySummary, setFamilySummary] = useState({
    declared_family_size: 1,
    registered_family_members_count: 0,
    allowed_additional_members: 0,
    remaining_member_slots: 0,
    can_add_more_members: true,
  });

  useEffect(() => {
    api.get('/family-members')
      .then((response) => setFamilySummary(response.data.profile || {}))
      .catch((error) => console.error(error));
  }, []);

  const handleUpload = async (file) => {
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

      setUploadedFiles((prev) => [response.data, ...prev]);
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('type', 'family_member_identity_document');
    if (memberId) {
      formData.append('family_member_id', memberId);
    }

    const response = await api.post('/beneficiary/documents', formData);

    setUploadedFiles((prev) => [response.data, ...prev]);
  };

  return (
    <div className="h-full bg-gray-50 flex flex-col overflow-hidden" dir="rtl">

      {/* Title Bar */}
      <div className="bg-[#005c4b] text-white py-4 md:py-6 px-4 text-center shrink-0">
        <h1 className="text-xl md:text-3xl font-bold mb-2">
          إدارة ورفع المستندات المطلوبة
        </h1>

        <p className="text-xs md:text-base opacity-90 max-w-2xl mx-auto">
          {memberName
            ? `يرجى رفع مستندات ${memberName} للتحقق من بيانات فرد الأسرة`
            : 'يرجى رفع مستندات فرد الأسرة للتحقق من بياناته'}
        </p>
      </div>

      <main className="max-w-6xl mx-auto w-full px-3 md:px-4 py-4 md:py-6 flex-1 min-h-0 overflow-y-auto flex flex-col">

        <div className="flex flex-col md:flex-row gap-4 md:gap-8 flex-1 min-h-[360px] md:min-h-0">

          {/* Upload Zone */}
          <div className="w-full md:flex-1 min-h-[300px] md:min-h-0">

            <UploadZone
              onUpload={handleUpload}
            />

          </div>

          {/* Required Docs */}
          <div className="w-full md:w-[320px] lg:w-[400px]">

            <DocumentList docs={uploadedFiles.length ? uploadedFiles : requiredDocs} />

          </div>

        </div>

        {/* Buttons */}
        <div className="mt-4 md:mt-6 flex flex-col md:flex-row justify-center gap-3 md:gap-4 shrink-0">

          <button
            onClick={() =>
              familySummary.can_add_more_members
                ? navigate('/beneficiary/family-registration', {
                    state: {
                      memberNumber: Number.isFinite(currentMemberNumber)
                        ? currentMemberNumber + 1
                        : 2,
                    },
                  })
                : null
            }
            disabled={!familySummary.can_add_more_members}
            className={`px-8 md:px-10 py-2.5 md:py-3 rounded-lg font-bold text-sm md:text-base transition ${
              familySummary.can_add_more_members
                ? 'bg-[#005c4b] text-white hover:bg-[#004a3f]'
                : 'bg-gray-300 text-gray-600 cursor-not-allowed'
            }`}
          >
            حفظ واضافة فرد جديد
          </button>

          <button
            onClick={() =>
              navigate('/beneficiary/request-success', {
                state: {
                  requestNumber: `SB-${Date.now().toString().slice(-8)}`,
                  requestStatus: 'قيد المراجعة',
                  beneficiaryName: user?.name || 'المستفيد',
                  createdAt: new Date().toISOString().slice(0, 10),
                },
              })
            }
            className="border border-[#005c4b] text-[#005c4b] px-8 md:px-10 py-2.5 md:py-3 rounded-lg font-bold text-sm md:text-base bg-white hover:bg-gray-50 transition"
          >
            تقديم طلب الإضافة
          </button>

        </div>

        {!familySummary.can_add_more_members && (
          <p className="mt-3 text-center text-sm font-semibold text-[#005c4b]">
            {`اكتمل عدد أفراد الأسرة المسموح به. تم تسجيل ${familySummary.registered_family_members_count} من أصل ${familySummary.allowed_additional_members} أفراد إضافيين.`}
          </p>
        )}

      </main>
    </div>
  );
};

export default UploadDocuments;
