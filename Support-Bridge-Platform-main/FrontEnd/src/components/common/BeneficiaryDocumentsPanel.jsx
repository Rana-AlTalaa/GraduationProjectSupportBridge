import React from 'react';
import { ExternalLink, FileText, Image as ImageIcon } from 'lucide-react';

const isImageDocument = (document) => {
  if (typeof document.is_image === 'boolean') return document.is_image;

  return /\.(jpe?g|png|webp)$/i.test(document.file_url || document.path || '');
};

const formatDate = (value) => {
  if (!value) return 'غير متوفر';

  return new Intl.DateTimeFormat('ar', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
};

const BeneficiaryDocumentsPanel = ({
  documents = [],
  title = 'المستندات المرفوعة',
  showReviewActions = false,
  showDeleteActions = false,
  onStatusChange,
  onDelete,
  updatingDocumentId = null,
  deletingDocumentId = null,
}) => (
  <section className="max-w-5xl mx-auto mt-6" dir="rtl">
    <div className="bg-white rounded-[18px] overflow-hidden border border-[#7B8F8C]">
      <div className="bg-[#9DBBB6] py-3 text-center">
        <h3 className="font-bold text-[18px] text-black">{title}</h3>
      </div>

      {documents.length === 0 ? (
        <div className="px-5 py-8 text-center text-[#6B7280]">
          لا توجد مستندات مرفوعة لهذا المستفيد.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-[#F7FAF9]">
          {documents.map((document) => {
            const fileUrl = document.file_url || document.path;
            const showImage = isImageDocument(document);

            return (
              <article
                key={document.id}
                className="bg-white border border-[#D1DEDB] rounded-lg overflow-hidden shadow-sm"
              >
                <div className="h-40 bg-[#E3EEEC] flex items-center justify-center overflow-hidden">
                  {showImage && fileUrl ? (
                    <img
                      src={fileUrl}
                      alt={document.type || document.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-[#005c4b]">
                      {document.is_pdf ? <FileText size={42} /> : <ImageIcon size={42} />}
                      <span className="text-sm font-bold">
                        {document.is_pdf ? 'ملف PDF' : 'ملف مستند'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <p className="text-[#005c4b] font-bold text-[15px] break-words">
                      {document.type || 'مستند داعم'}
                    </p>
                    <p className="text-[#111827] text-[12px] mt-1">
                      {document.owner_type === 'family_member'
                        ? `فرد الأسرة: ${document.family_member_name || document.family_member_id}`
                        : 'رب الأسرة'}
                    </p>
                    <p className="text-[#6B7280] text-[12px] break-words mt-1">
                      {document.name}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-[12px]">
                    <span className={`text-white rounded-full px-3 py-1 ${document.color || 'bg-orange-500'}`}>
                      {document.badge || document.status || 'جاري المراجعة'}
                    </span>
                    <span className="text-[#6B7280]">{formatDate(document.uploaded_at)}</span>
                  </div>

                  {fileUrl && (
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-[#005c4b] text-sm font-bold hover:underline"
                    >
                      فتح المستند
                      <ExternalLink size={15} />
                    </a>
                  )}

                  {showReviewActions && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E5E7EB]">
                      <button
                        type="button"
                        disabled={updatingDocumentId === document.id || document.status === 'approved'}
                        onClick={() => onStatusChange?.(document.id, 'approved')}
                        className="bg-emerald-600 text-white rounded-lg px-4 py-2 text-xs font-bold disabled:opacity-50"
                      >
                        اعتماد
                      </button>
                      <button
                        type="button"
                        disabled={updatingDocumentId === document.id || document.status === 'rejected'}
                        onClick={() => onStatusChange?.(document.id, 'rejected')}
                        className="bg-red-600 text-white rounded-lg px-4 py-2 text-xs font-bold disabled:opacity-50"
                      >
                        رفض
                      </button>
                      <button
                        type="button"
                        disabled={updatingDocumentId === document.id || document.status === 'pending'}
                        onClick={() => onStatusChange?.(document.id, 'pending')}
                        className="border border-[#005c4b] text-[#005c4b] rounded-lg px-4 py-2 text-xs font-bold disabled:opacity-50"
                      >
                        قيد المراجعة
                      </button>
                    </div>
                  )}

                  {showDeleteActions && (
                    <div className="pt-2 border-t border-[#E5E7EB]">
                      <button
                        type="button"
                        disabled={deletingDocumentId === document.id}
                        onClick={() => onDelete?.(document.id)}
                        className="bg-red-600 text-white rounded-lg px-4 py-2 text-xs font-bold disabled:opacity-50"
                      >
                        حذف المستند
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  </section>
);

export default BeneficiaryDocumentsPanel;
