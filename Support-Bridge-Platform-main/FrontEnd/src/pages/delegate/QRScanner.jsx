import { useEffect, useRef, useState } from 'react';
import { BarcodeFormat, BrowserMultiFormatReader } from '@zxing/browser';
import { Camera, FileImage, Loader2, QrCode, ShieldCheck, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../lib/api';

const detectorFormats = ['qr_code', 'code_128', 'code_39', 'ean_13', 'ean_8', 'upc_a', 'upc_e'];
const supportedFormats = [
  BarcodeFormat.QR_CODE,
  BarcodeFormat.CODE_128,
  BarcodeFormat.CODE_39,
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.UPC_A,
  BarcodeFormat.UPC_E,
];

const createReader = () => {
  const reader = new BrowserMultiFormatReader();
  reader.possibleFormats = supportedFormats;
  return reader;
};

const getDeviceSession = () => {
  const existing = sessionStorage.getItem('support_bridge_device_session');
  if (existing) return existing;

  const value = crypto.randomUUID();
  sessionStorage.setItem('support_bridge_device_session', value);
  return value;
};

const createDetector = () => {
  try {
    return new window.BarcodeDetector({ formats: detectorFormats });
  } catch {
    return new window.BarcodeDetector();
  }
};

const QRScanner = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanTimerRef = useRef(null);
  const readerRef = useRef(createReader());
  const readerControlsRef = useRef(null);

  const [projectId, setProjectId] = useState(location.state?.projectId || '');
  const [projectLabel] = useState(location.state?.projectLabel || '');
  const [beneficiaryId] = useState(location.state?.beneficiaryId || '');
  const [beneficiaryName] = useState(location.state?.beneficiaryName || '');
  const [qrToken, setQrToken] = useState('');
  const [cameraStatus, setCameraStatus] = useState('idle');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const stopCamera = () => {
    readerControlsRef.current?.stop?.();
    readerControlsRef.current = null;

    if (scanTimerRef.current) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraStatus('idle');
  };

  const readFromVideo = async () => {
    if (!('BarcodeDetector' in window) || !videoRef.current) return;

    try {
      const detector = createDetector();
      const codes = await detector.detect(videoRef.current);

      if (codes[0]?.rawValue) {
        setQrToken(codes[0].rawValue);
        stopCamera();
      }
    } catch {
      setError('تعذر قراءة الباركود من الكاميرا');
      stopCamera();
    }
  };

  const startCamera = async () => {
    setError('');

    try {
      setCameraStatus('starting');

      if ('BarcodeDetector' in window) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });

        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraStatus('active');
        scanTimerRef.current = window.setInterval(readFromVideo, 700);
        return;
      }

      readerControlsRef.current = await readerRef.current.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (result) => {
          if (result?.getText()) {
            setQrToken(result.getText());
            stopCamera();
          }
        },
      );

      setCameraStatus('active');
    } catch {
      setError('تعذر تشغيل الكاميرا. تحقق من صلاحيات المتصفح.');
      setCameraStatus('idle');
    }
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');

    try {
      if ('BarcodeDetector' in window) {
        const bitmap = await createImageBitmap(file);
        const detector = createDetector();
        const codes = await detector.detect(bitmap);

        if (codes[0]?.rawValue) {
          setQrToken(codes[0].rawValue);
          return;
        }
      }

      const imageUrl = URL.createObjectURL(file);
      const result = await readerRef.current.decodeFromImageUrl(imageUrl);
      URL.revokeObjectURL(imageUrl);
      setQrToken(result.getText());
    } catch {
      setError('تعذر قراءة صورة الباركود المحددة.');
    }
  };

  const navigateWithFailure = (reason, commonState) => {
    navigate('/delegate/scanner-result', {
      state: {
        valid: false,
        confirmed: false,
        reason,
        ...commonState,
      },
    });
  };

  const submitScan = async ({ confirmDistribution = false } = {}) => {
    if (!projectId || !qrToken.trim()) {
      setError('حدد المشروع وأدخل رمز المستفيد قبل المتابعة.');
      return;
    }

    const deviceSession = getDeviceSession();
    const commonState = {
      projectId: Number(projectId),
      projectLabel,
      beneficiaryId: beneficiaryId ? Number(beneficiaryId) : null,
      beneficiaryName,
      qrToken: qrToken.trim(),
      deviceSession,
    };

    try {
      setLoading(true);
      setError('');

      if (confirmDistribution) {
        const formData = new FormData();
        formData.append('project_id', String(Number(projectId)));
        formData.append('qr_token', qrToken.trim());
        formData.append('device_session', deviceSession);

        if (beneficiaryId) {
          formData.append('beneficiary_id', String(Number(beneficiaryId)));
        }

        const response = await api.post('/distributions/confirm', formData);

        navigate('/delegate/scanner-result', {
          state: {
            ...commonState,
            ...response.data,
          },
        });

        return;
      }

      const payload = {
        project_id: Number(projectId),
        qr_token: qrToken.trim(),
        beneficiary_id: beneficiaryId ? Number(beneficiaryId) : undefined,
        device_session: deviceSession,
      };

      const response = await api.post('/distributions/validate-qr', payload);

      navigate('/delegate/scanner-result', {
        state: {
          ...commonState,
          ...response.data,
          confirmed: false,
        },
      });
    } catch (err) {
      navigateWithFailure(err.response?.data?.reason || 'validation_failed', commonState);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => stopCamera, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#d7dedc] font-sans" dir="rtl">
      <main className="flex-1 flex flex-col items-center justify-center relative p-4 md:p-6">
        <div className="w-full max-w-xl bg-white rounded-2xl shadow-sm p-5 md:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100">
              <X size={20} />
            </button>

            <div className="flex items-center gap-2 text-[#0b4f86]">
              <QrCode size={24} />
              <h1 className="text-xl font-bold">مسح الباركود / QR</h1>
            </div>
          </div>

          {projectLabel && (
            <p className="text-sm text-gray-500 text-right">
              المشروع: {projectLabel}
            </p>
          )}

          {beneficiaryName && (
            <p className="text-sm text-gray-500 text-right">
              المستفيد: {beneficiaryName}
            </p>
          )}

          <label className="block text-sm font-bold text-gray-700">رقم المشروع</label>
          <input
            type="number"
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
            readOnly={Boolean(beneficiaryId)}
            className={`w-full rounded-xl border border-gray-300 px-4 py-3 text-right outline-none focus:ring-2 focus:ring-[#2386df] ${beneficiaryId ? 'bg-gray-100 text-gray-500' : ''}`}
            placeholder="أدخل رقم المشروع"
          />

          <div className="rounded-2xl overflow-hidden bg-[#0b4f86] aspect-video flex items-center justify-center">
            <video
              ref={videoRef}
              className={`w-full h-full object-cover ${cameraStatus === 'active' ? 'block' : 'hidden'}`}
              muted
              playsInline
            />
            {cameraStatus !== 'active' && (
              <div className="text-white text-center space-y-2 px-4">
                <Camera size={42} className="mx-auto opacity-80" />
                <p className="text-sm">شغّل الكاميرا أو ارفع صورة للباركود أو أدخل الرمز يدويًا</p>
              </div>
            )}
          </div>

          <input
            value={qrToken}
            onChange={(event) => setQrToken(event.target.value)}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-right outline-none focus:ring-2 focus:ring-[#2386df]"
            placeholder="رمز المستفيد"
          />

          {error && (
            <div className="rounded-xl bg-red-50 text-red-600 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={cameraStatus === 'active' ? stopCamera : startCamera}
              disabled={loading}
              className="bg-[#0b4f86] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Camera size={18} />
              {cameraStatus === 'active' ? 'إيقاف الكاميرا' : 'تشغيل الكاميرا'}
            </button>

            <label className="border border-[#2386df] text-[#0b4f86] py-3 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer">
              <FileImage size={18} />
              رفع صورة الرمز
              <input type="file" accept="image/*" hidden onChange={handleFile} />
            </label>

            <button
              type="button"
              onClick={() => submitScan({ confirmDistribution: false })}
              disabled={loading}
              className="border border-[#0b4f86] text-[#0b4f86] py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              تحقق فقط
            </button>

            <button
              type="button"
              onClick={() => submitScan({ confirmDistribution: true })}
              disabled={loading}
              className="bg-[#2386df] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
              توزيع كامل
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default QRScanner;
