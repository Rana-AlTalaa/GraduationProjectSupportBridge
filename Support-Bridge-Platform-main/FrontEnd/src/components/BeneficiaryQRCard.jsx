import { Download, Printer, QrCode } from 'lucide-react';
import { QRCode } from 'react-qr-code';

const safeFileName = (value = 'beneficiary') =>
  value
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-')
    || 'beneficiary';

const BeneficiaryQRCard = ({
  token,
  beneficiaryName = 'beneficiary',
  active = false,
  status = '',
  size = 120,
}) => {
  const normalizedStatus = String(status || '').toLowerCase();
  const isVerified = ['platform_verified', 'active'].includes(normalizedStatus)
    || status === 'معتمد';
  const canRender = Boolean(token && active && isVerified);
  const svgId = `beneficiary-qr-svg-${safeFileName(beneficiaryName)}`;

  const handleDownload = () => {
    const svg = document.getElementById(svgId);
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `qr-${safeFileName(beneficiaryName)}.svg`;
    link.click();

    URL.revokeObjectURL(url);
  };

  if (!canRender) {
    return (
      <div className="bg-black rounded-xl p-4 flex flex-col items-center gap-3 opacity-70">
        <div className="w-24 h-24 bg-gray-800 rounded-xl flex flex-col items-center justify-center text-white/70 text-xs text-center px-2">
          <QrCode size={28} className="mb-2" />
          QR غير متاح
        </div>
        <p className="text-gray-400 text-xs text-center">
          يتطلب اعتماد الحساب من المنصة
        </p>
      </div>
    );
  }

  return (
    <div className="bg-black rounded-xl p-4 flex flex-col items-center gap-3 print:bg-white print:text-black">
      <div className="bg-white rounded-xl p-2">
        <QRCode
          id={svgId}
          value={token}
          size={size}
          bgColor="#FFFFFF"
          fgColor="#000000"
          level="M"
        />
      </div>

      <p className="text-white/60 text-[10px] max-w-[160px] truncate print:text-black">
        {token}
      </p>

      <div className="flex items-center gap-3 print:hidden">
        <button
          type="button"
          onClick={handleDownload}
          title="تحميل QR"
          className="text-white/70 hover:text-white transition"
        >
          <Download size={17} />
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          title="طباعة QR"
          className="text-white/70 hover:text-white transition"
        >
          <Printer size={17} />
        </button>
      </div>
    </div>
  );
};

export default BeneficiaryQRCard;
