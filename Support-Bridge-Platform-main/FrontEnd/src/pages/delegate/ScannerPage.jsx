import { useState } from 'react';
import { CheckCircle2, Loader2, PenLine, Upload, XCircle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../lib/api';

const reasonLabels = {
  representative_not_assigned_to_project: 'المندوب غير مخصص لهذا المشروع',
  invalid_or_expired_qr: 'رمز المستفيد غير صالح أو منتهي',
  beneficiary_suspended: 'حساب المستفيد موقوف',
  beneficiary_not_platform_verified: 'المستفيد غير معتمد من المنصة',
  beneficiary_not_eligible_for_project: 'المستفيد غير مؤهل للاستلام في هذا المشروع',
  beneficiary_mismatch: 'الرمز يخص مستفيدًا آخر غير المستفيد المختار',
  duplicate_distribution: 'تم تسجيل تسليم سابق لهذا المستفيد',
  validation_failed: 'تعذر تنفيذ العملية',
};

const ScannerPage = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const [proofPhoto, setProofPhoto] = useState(null);
  const [signature, setSignature] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(Boolean(state?.confirmed));
  const [error, setError] = useState('');
  const [project, setProject] = useState(state?.project || null);
  const [beneficiary, setBeneficiary] = useState(state?.beneficiary || null);
  const [distribution, setDistribution] = useState(state?.distribution || null);

  const valid = Boolean(state?.valid || state?.confirmed);
  const projectName = project?.name || state?.projectLabel;
  const beneficiaryName = beneficiary?.full_name || beneficiary?.name || state?.beneficiaryName;

  const confirmDistribution = async () => {
    try {
      setConfirming(true);
      setError('');

      const formData = new FormData();
      formData.append('project_id', String(state.projectId));
      formData.append('qr_token', state.qrToken);
      formData.append('device_session', state.deviceSession || '');

      if (state?.beneficiaryId) {
        formData.append('beneficiary_id', String(state.beneficiaryId));
      }

      if (signature) formData.append('signature_path', signature);
      if (proofPhoto) formData.append('proof_photo', proofPhoto);

      const response = await api.post('/distributions/confirm', formData);
      setConfirmed(true);
      setProject(response.data.project || project);
      setBeneficiary(response.data.beneficiary || beneficiary);
      setDistribution(response.data.distribution || distribution);
    } catch (err) {
      setError(
        err.response?.data?.reason
          ? reasonLabels[err.response.data.reason] || err.response.data.reason
          : 'تعذر تأكيد التسليم',
      );
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen font-sans bg-[#d7dedc]" dir="rtl">
      <main className="flex-grow flex items-center justify-center px-4 md:px-6 py-8">
        <div className="w-full max-w-xl bg-white rounded-2xl shadow-sm p-5 md:p-7 space-y-5">
          <div className="flex items-center justify-center">
            {valid ? (
              <CheckCircle2 size={64} className="text-emerald-600" />
            ) : (
              <XCircle size={64} className="text-red-500" />
            )}
          </div>

          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-[#0b4f86]">
              {confirmed
                ? 'تم التوزيع الكامل'
                : valid
                  ? 'المستفيد مؤهل للاستلام'
                  : reasonLabels[state?.reason] || 'المستفيد غير مؤهل للاستلام'}
            </h1>

            {beneficiaryName && (
              <p className="text-sm text-gray-500">
                المستفيد: {beneficiaryName}
                {beneficiary?.id ? ` - رقم المستفيد #${beneficiary.id}` : ''}
              </p>
            )}

            {projectName && (
              <p className="text-sm text-gray-500">
                المشروع: {projectName}
              </p>
            )}

            {confirmed && project?.status === 'completed' && (
              <p className="text-sm font-medium text-emerald-600">
                اكتمل توزيع جميع مستفيدي هذا المشروع.
              </p>
            )}

            {confirmed && distribution?.delivered_at && (
              <p className="text-xs text-gray-400">
                وقت التسليم: {distribution.delivered_at}
              </p>
            )}
          </div>

          {valid && !confirmed && (
            <div className="space-y-4">
              <div>
                <label className="block mb-2 text-sm font-bold text-gray-700">
                  إثبات صورة التسليم
                </label>
                <label className="border border-dashed border-[#2386df] rounded-xl p-4 flex items-center justify-center gap-2 text-[#0b4f86] cursor-pointer">
                  <Upload size={18} />
                  {proofPhoto?.name || 'اختيار صورة'}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    hidden
                    onChange={(event) => setProofPhoto(event.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold text-gray-700">
                  توقيع المستفيد
                </label>
                <div className="relative">
                  <PenLine size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#2386df]" />
                  <input
                    value={signature}
                    onChange={(event) => setSignature(event.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-right outline-none focus:ring-2 focus:ring-[#2386df]"
                    placeholder="اسم الموقّع أو مرجع التوقيع"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 text-red-600 px-4 py-3 text-sm">
                  {error}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {valid && !confirmed && (
              <button
                onClick={confirmDistribution}
                disabled={confirming}
                className="bg-[#2386df] hover:bg-[#358778] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {confirming && <Loader2 size={18} className="animate-spin" />}
                توزيع كامل
              </button>
            )}

            <button
              onClick={() => navigate('/delegate/scanner', {
                state: {
                  projectId: state?.projectId,
                  projectLabel: state?.projectLabel,
                  beneficiaryId: state?.beneficiaryId,
                  beneficiaryName: state?.beneficiaryName,
                },
              })}
              className="border-2 border-[#2386df] text-[#2d5f5a] py-3 rounded-xl font-bold hover:bg-[#2386df]/10"
            >
              مسح جديد
            </button>

            <button
              onClick={() => navigate('/delegate/dashboard')}
              className="bg-[#0b4f86] text-white py-3 rounded-xl font-bold sm:col-span-2"
            >
              العودة للوحة التحكم
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ScannerPage;
