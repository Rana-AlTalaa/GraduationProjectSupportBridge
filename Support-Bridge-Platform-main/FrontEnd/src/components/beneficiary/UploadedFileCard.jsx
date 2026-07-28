import { FileText } from 'lucide-react';

const UploadedFileCard = ({ file }) => (
  <div>
    <div className="bg-[#deebf6] p-3 md:p-4 rounded-xl flex justify-between items-center shadow-sm w-full max-w-2xl mx-auto">
      <div className="flex items-center gap-2 md:gap-4">
        <div className="bg-white p-1.5 md:p-2 rounded-lg text-blue-800 flex-shrink-0">
          <FileText size={22} className="md:w-7 md:h-7" />
        </div>
        <div>
          <div className="font-bold text-gray-700 text-sm md:text-base">{file.name}</div>
          <div className="text-xs md:text-sm text-gray-500">{file.size}</div>
        </div>
      </div>
      <span className={`${file.color} text-white rounded-lg font-medium text-xs md:text-sm w-20 md:w-28 text-center py-1.5 md:py-2 flex-shrink-0`}>
        {file.badge}
      </span>
    </div>
    {file.status === 'rejected' && (
      <div className="mt-2 bg-red-100 border border-red-300 text-red-900 p-3 md:p-4 rounded-xl text-xs md:text-sm leading-relaxed">
        <span className="font-bold">سبب الرفض: </span>
        صيغة المستند مرفوضة الرجاء رفعه بصيغة pdf
        <br />
        ويوجد مستند لم يتم رفعه
      </div>
    )}
  </div>
);

export default UploadedFileCard;