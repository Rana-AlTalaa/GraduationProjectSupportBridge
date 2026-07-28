const DocumentList = ({ docs }) => (
  <div className="bg-[#d5e4e2] rounded-2xl shadow-sm border border-gray-200 overflow-hidden h-full">
    <div className="bg-[#005c4b] text-white py-3 md:py-4 px-4 md:px-6 text-base md:text-xl font-medium text-center">
      قائمة المستندات المطلوبة
    </div>
    <div className="p-3 md:p-4 space-y-2 md:space-y-3">
      {docs.map((doc, idx) => (
        <div key={idx} className="bg-white/40 p-3 md:p-4 rounded-lg">
          <div className="font-bold text-gray-700 text-sm md:text-base">
            {doc.title || doc.name || doc.type}
          </div>
          {doc.badge && (
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className={`${doc.color || 'bg-orange-500'} text-white rounded-lg text-xs px-3 py-1`}>
                {doc.badge}
              </span>
              {doc.file_url && (
                <a
                  href={doc.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-[#005c4b] underline"
                >
                  عرض الملف
                </a>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
);

export default DocumentList;
