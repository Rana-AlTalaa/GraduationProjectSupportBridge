import { useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FilePlus, X, CheckCircle } from 'lucide-react';

const ReportIssuancePage = () => {

  const navigate = useNavigate();
  const { state } = useLocation();
  const assistance = state?.assistance;

  const fileInputRef = useRef(null);

  const [files, setFiles] = useState([]);
  const [actualFiles, setActualFiles] = useState([]); // الملفات الحقيقية
  const [code, setCode] = useState(assistance?.code || state?.projectId || '');
  const [details, setDetails] = useState('');

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    // احفظ الملفات الحقيقية
    setActualFiles((prev) => [...prev, ...selectedFiles]);

    selectedFiles.forEach((file) => {
      const fileId = Date.now() + Math.random();
      const newFile = { id: fileId, name: file.name, progress: 0, uploaded: false };
      setFiles((prev) => [...prev, newFile]);
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setFiles((prevFiles) =>
          prevFiles.map((f) =>
            f.id === fileId ? { ...f, progress, uploaded: progress >= 100 } : f
          )
        );
        if (progress >= 100) clearInterval(interval);
      }, 200);
    });
    e.target.value = '';
  };

  const removeFile = (id, fileName) => {
    setFiles((prev) => prev.filter((file) => file.id !== id));
    setActualFiles((prev) => prev.filter((file) => file.name !== fileName));
  };

  const handleSend = () => {
    navigate("/delegate/notifications", {
      state: {
        prefillMessage: `كود المساعدة: ${code}\nتفاصيل المستندات: ${details}`,
        prefillFiles: actualFiles, // ارسل الملفات الحقيقية
      }
    });
  };

  return (
    <div className="bg-gray-100 font-sans" dir="rtl">

      <div className="bg-[#0b4f86] text-white py-6 md:py-10 px-4 text-center">
        <h1 className="text-2xl md:text-4xl font-bold mb-2 md:mb-4">إصدار تقرير</h1>
        <p className="text-xs md:text-sm opacity-90 max-w-lg mx-auto leading-relaxed">
          يرجى تعبئة التفاصيل أدناه بدقة لضمان سرعة الإستجابة من فريق الدعم الفني والإداري
        </p>
      </div>

      <main className="max-w-4xl mx-auto px-3 md:px-4 mt-5 md:mt-8 mb-8 md:mb-12">

        <div className="flex justify-end mb-3 md:mb-4">
          <button
            onClick={handleSend}
            className="bg-[#0875d1] hover:bg-[#259181] text-white px-4 md:px-6 py-2 rounded-lg text-xs md:text-sm font-medium transition-all shadow-md cursor-pointer"
          >
            إرسال تقرير للمؤسسة
          </button>
        </div>

        <div className="bg-[#d7e1e0] rounded-2xl p-4 md:p-6 lg:p-10 shadow-sm">

          <div className="mb-5 md:mb-8">
            <label className="block text-gray-800 font-bold mb-2 md:mb-3 text-base md:text-lg text-right">
              كود المساعدة
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full md:w-1/2 bg-transparent border-2 border-[#9db3b1] rounded-xl px-4 py-2.5 md:py-3 text-sm md:text-base focus:outline-none focus:border-[#0875d1] transition-all"
            />
          </div>

          <div className="mb-5 md:mb-8">
            <label className="block text-gray-800 font-bold mb-2 md:mb-3 text-base md:text-lg text-right">
              تفاصيل المستندات
            </label>
            <textarea
              rows="5"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full bg-transparent border-2 border-[#9db3b1] rounded-2xl px-4 py-3 text-sm md:text-base focus:outline-none focus:border-[#0875d1] transition-all resize-none"
            />
          </div>

          <div className="bg-[#deebf6] rounded-2xl p-6 md:p-8 border-2 border-dashed border-gray-400 flex flex-col items-center justify-center text-center h-full">

            <input
              type="file"
              multiple
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            />

            <div className="bg-white/70 p-4 rounded-2xl shadow-inner mb-5">
              <FilePlus className="w-14 h-14 md:w-16 md:h-16 text-[#0b4f86]" strokeWidth={1.5} />
            </div>

            <h2 className="text-[#0b4f86] text-xl md:text-2xl font-bold mb-2">اسحب وأفلت ملفاتك هنا</h2>
            <p className="text-[#0b4f86] mb-5 text-lg">أو</p>

            <button
              onClick={() => fileInputRef.current.click()}
              className="bg-[#0875d1] hover:bg-[#1d8b86] transition text-white px-7 py-3 rounded-xl font-bold text-sm md:text-base"
            >
              اختيار ملف من جهازك
            </button>

            {files.length > 0 && (
              <div className="w-full mt-8 space-y-5 max-w-md">
                {files.map((file) => (
                  <div key={file.id} className="bg-white/60 rounded-xl p-4 shadow-sm">
                    <div className="flex justify-between items-center mb-2 text-sm font-bold text-[#0b4f86]">
                      <span>{file.progress}%</span>
                      <span className="truncate max-w-[220px]">
                        {file.uploaded ? 'تم رفع:' : 'جاري رفع:'} {file.name}
                      </span>
                    </div>
                    <div className="w-full bg-gray-300 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-[#0b4f86] h-full rounded-full transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center mt-3">
                      {file.uploaded && (
                        <div className="flex items-center gap-1 text-green-600 text-xs font-bold">
                          <CheckCircle size={14} />
                          تم الرفع بنجاح
                        </div>
                      )}
                      <button
                        onClick={() => removeFile(file.id, file.name)}
                        className="border border-gray-400 hover:bg-gray-100 transition text-gray-700 px-3 py-1 rounded-lg text-xs flex items-center gap-1"
                      >
                        <X size={12} />
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Outlet />
    </div>
  );
};

export default ReportIssuancePage;