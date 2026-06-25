import { useRef, useState } from 'react';
import { FilePlus, X } from 'lucide-react';
import { uploadErrorMessage } from '../../lib/uploads';

const UploadZone = ({ onUpload }) => {
  const fileInputRef = useRef(null);
  const [files, setFiles] = useState([]);

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    
    newFiles.forEach((file) => {
      const id = Date.now() + Math.random();
      setFiles((prev) => [...prev, { id, file, progress: 0, done: false, error: '' }]);

      let current = 0;
      const interval = setInterval(() => {
        current = Math.min(current + 5, 90);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id ? { ...f, progress: current } : f
          )
        );
      }, 100);

      Promise.resolve(onUpload?.(file))
        .then(() => {
          clearInterval(interval);
          setFiles((prev) =>
            prev.map((f) =>
              f.id === id ? { ...f, progress: 100, done: true, error: '' } : f
            )
          );
        })
        .catch((error) => {
          clearInterval(interval);
          console.error('Document upload failed:', {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
          });
          setFiles((prev) =>
            prev.map((f) =>
              f.id === id
                ? {
                    ...f,
                    progress: current,
                    done: false,
                    error: uploadErrorMessage(error, 'تعذر رفع الملف'),
                  }
                : f
            )
          );
        });
    });

    fileInputRef.current.value = '';
  };

  const handleCancel = (id) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="bg-[#d5e4e2] rounded-2xl p-4 md:p-8 border-2 border-dashed border-gray-400 flex flex-col items-center justify-center text-center h-full">

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*,.pdf,application/pdf"
        multiple
      />

      <div className="bg-white/60 p-3 md:p-4 rounded-xl mb-4 md:mb-6 shadow-inner">
        <FilePlus size={48} className="md:w-16 md:h-16 text-[#005f52]" strokeWidth={1.5} />
      </div>

      <h2 className="text-lg md:text-2xl font-bold text-[#005f52] mb-1">
        اسحب وأفلت ملفاتك هنا
      </h2>
      <p className="text-base md:text-xl text-[#005f52] mb-4 md:mb-6">أو</p>

      <button
        onClick={() => fileInputRef.current.click()}
        className="bg-[#24a19c] text-white px-5 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-sm md:text-lg mb-5 md:mb-8 hover:bg-[#1e8a86] transition cursor-pointer"
      >
        اختيار ملف من جهازك
      </button>

      {files.length > 0 && (
        <div className="w-full max-w-sm space-y-4">
          {files.map(({ id, file, progress, done, error }) => (
            <div key={id}>
              <div className="flex justify-between text-xs md:text-sm mb-2 font-medium text-[#005f52]">
                <span>{progress}%</span>
                <span>{done ? 'تم رفع:' : error ? 'فشل رفع:' : 'جاري رفع:'} {file.name}</span>
              </div>
              <div className="w-full bg-gray-300 rounded-full h-2.5 md:h-3 mb-2">
                <div
                  className="bg-[#005f52] h-2.5 md:h-3 rounded-full transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between items-center">
                {done && <span className="text-green-600 text-xs font-bold">✓ تم الرفع بنجاح</span>}
                {error && <span className="text-red-600 text-xs font-bold">{error}</span>}
                <div className="flex justify-end w-full">
                  <button
                    onClick={() => handleCancel(id)}
                    className="text-gray-600 border border-gray-400 px-4 py-1 rounded-lg text-xs md:text-sm hover:bg-gray-100 cursor-pointer flex items-center gap-1"
                  >
                    <X size={12} /> إلغاء
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default UploadZone;
