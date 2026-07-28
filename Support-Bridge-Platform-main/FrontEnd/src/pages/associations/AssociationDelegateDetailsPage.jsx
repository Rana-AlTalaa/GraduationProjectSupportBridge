import { ArrowLeft, KeyRound, Loader2, ShieldCheck, UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../lib/api';

const AssociationDelegateDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [delegate, setDelegate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [otpCode, setOtpCode] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [otpError, setOtpError] = useState('');
  const [savingOtp, setSavingOtp] = useState(false);

  useEffect(() => {
    let ignore = false;

    const fetchDelegate = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/representatives/${id}`);

        if (ignore) {
          return;
        }

        setDelegate(response.data || null);
        setOtpCode(response.data?.otp_code || '');
      } catch {
        if (!ignore) {
          setDelegate(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchDelegate();

    return () => {
      ignore = true;
    };
  }, [id]);

  const handleOtpChange = (value) => {
    setOtpCode(value.replace(/\D/g, '').slice(0, 5));
    setOtpError('');
    setOtpMessage('');
  };

  const handleOtpSave = async () => {
    if (!/^\d{5}$/.test(otpCode)) {
      setOtpError('رمز OTP يجب أن يتكون من 5 أرقام');
      setOtpMessage('');
      return;
    }

    try {
      setSavingOtp(true);
      setOtpError('');
      setOtpMessage('');

      const response = await api.patch(`/representatives/${id}/otp`, {
        otp_code: otpCode,
      });

      setDelegate(response.data || null);
      setOtpCode(response.data?.otp_code || otpCode);
      setOtpMessage('تم تحديث رمز OTP للمندوب بنجاح');
    } catch (error) {
      setOtpError(error.response?.data?.message || 'تعذر تحديث رمز OTP حاليًا');
    } finally {
      setSavingOtp(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#edf3f1] flex flex-col">
      <header className="bg-[#005c4b] text-white px-6 py-4 flex items-center justify-between" dir="ltr">
        <button
          onClick={() => navigate('/associations/dashboard')}
          className="p-2 rounded-full hover:bg-white/10 transition"
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-xl font-bold">تفاصيل المندوب</h1>
      </header>

      <main className="max-w-3xl w-full mx-auto p-6 flex-1">
        {loading ? (
          <div className="bg-white rounded-2xl p-10 shadow-sm flex items-center justify-center text-[#005c4b] gap-3">
            <Loader2 className="animate-spin" size={22} />
            <span>جاري تحميل بيانات المندوب...</span>
          </div>
        ) : !delegate ? (
          <div className="bg-white rounded-2xl p-10 shadow-sm text-center text-gray-500">
            تعذر تحميل بيانات المندوب.
          </div>
        ) : (
          <div className="space-y-6">
            <section className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-center">
                <div className="h-24 w-24 overflow-hidden rounded-full bg-[#0f766e] text-white flex items-center justify-center text-3xl font-bold">
                  {delegate?.user?.avatar_url ? (
                    <img
                      src={delegate.user.avatar_url}
                      alt={delegate?.user?.name || 'المندوب'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    delegate?.user?.name?.charAt(0) || 'م'
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 text-[#005c4b]">
                <UserCheck size={28} />
                <h2 className="text-2xl font-bold">{delegate?.user?.name || 'المندوب'}</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-[#edf3f1] p-4">
                  <span className="block text-gray-500 mb-1">البريد الإلكتروني</span>
                  <strong>{delegate?.user?.email || '-'}</strong>
                </div>
                <div className="rounded-xl bg-[#edf3f1] p-4">
                  <span className="block text-gray-500 mb-1">رقم التواصل</span>
                  <strong>{delegate?.user?.phone || '-'}</strong>
                </div>
                <div className="rounded-xl bg-[#edf3f1] p-4">
                  <span className="block text-gray-500 mb-1">المنطقة</span>
                  <strong>{delegate?.region || '-'}</strong>
                </div>
                <div className="rounded-xl bg-[#edf3f1] p-4">
                  <span className="block text-gray-500 mb-1">الحالة</span>
                  <strong>{delegate?.status || '-'}</strong>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#005c4b]">
                <ShieldCheck size={24} />
                <div>
                  <h3 className="text-xl font-bold">OTP المندوب</h3>
                  <p className="text-sm text-gray-500">
                    هذا الرمز يُستخدم عند تحقق المندوب من تسجيل الدخول.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#edf3f1] p-4 flex items-start gap-3">
                <KeyRound size={18} className="text-[#0f766e] mt-1" />
                <div className="text-sm text-[#244b46]">
                  <p className="font-semibold">
                    {delegate?.has_custom_otp ? 'يوجد رمز مخصص لهذا المندوب.' : 'المندوب يستخدم الرمز الحالي الظاهر أدناه.'}
                  </p>
                  <p className="text-gray-500 mt-1">
                    أدخل 5 أرقام فقط، وسيتم اعتمادها مباشرة في شاشة التحقق الخاصة بالمندوب.
                  </p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-3 md:items-end">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-[#005c4b] mb-2">
                    رمز OTP الحالي
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={otpCode}
                    onChange={(event) => handleOtpChange(event.target.value)}
                    placeholder="مثال: 24680"
                    className="w-full rounded-xl border border-[#c7d9d5] bg-[#f7fbfa] px-4 py-3 text-left tracking-[0.35em] text-lg font-bold text-[#163b37] focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleOtpSave}
                  disabled={savingOtp}
                  className="rounded-xl bg-[#0f766e] px-6 py-3 text-white font-semibold hover:bg-[#0b5d56] transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {savingOtp ? 'جاري الحفظ...' : 'حفظ OTP'}
                </button>
              </div>

              {otpError && (
                <div className="rounded-xl bg-[#fff1f0] px-4 py-3 text-sm text-[#b42318]">
                  {otpError}
                </div>
              )}

              {otpMessage && (
                <div className="rounded-xl bg-[#eaf7f4] px-4 py-3 text-sm text-[#0f766e]">
                  {otpMessage}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default AssociationDelegateDetailsPage;
