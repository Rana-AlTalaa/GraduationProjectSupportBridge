import { Eye, CheckCircle, XCircle } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const styles = {
    'معتمد': 'text-emerald-600',
    'مرفوض': 'text-red-500',
    'جاري': 'text-orange-500',
    'ملغي': 'text-gray-400',
  };

  const dots = {
    'معتمد': 'bg-emerald-500',
    'مرفوض': 'bg-red-500',
    'جاري': 'bg-orange-500',
    'ملغي': 'bg-gray-400',
  };

  return (
    <div className={`flex items-center gap-1 justify-center font-bold text-xs md:text-sm ${styles[status] || 'text-gray-500'}`}>
      <div className={`w-2 h-2 rounded-full ${dots[status] || 'bg-gray-400'}`}></div>
      {status}
    </div>
  );
};

const AdminDataTable = ({ title, columns, rows }) => {
  return (
    <div className="ui-card overflow-hidden" dir="rtl">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#d8e3ee] bg-[#f7faff] p-3 md:p-4">
        <div className="flex items-center gap-2 text-[#0b4f86] font-bold text-sm md:text-base">
          <span>{title}</span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="ui-table w-full text-right border-collapse text-xs md:text-sm">
          <thead>
            <tr className="bg-gradient-to-l from-[#061f3d] to-[#0b4f86] text-white">
              {columns.map((col, i) => (
                <th key={i} className="p-2 md:p-4 font-semibold whitespace-nowrap">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={`border-b hover:bg-gray-50 transition ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
              >
                {row.cells.map((cell, j) => (
                  <td key={j} className="p-2 md:p-4 whitespace-nowrap">
                    {cell.type === 'status' ? (
                      <StatusBadge status={cell.value} />
                    ) : cell.type === 'actions' ? (
                      <div className="flex items-center gap-1 md:gap-2 justify-center">
                        {cell.showApprove && (
                          <CheckCircle
                            size={14}
                            className="md:w-4 md:h-4 text-emerald-500 cursor-pointer hover:scale-110 transition"
                          />
                        )}
                        {cell.showReject && (
                          <XCircle
                            size={14}
                            className="md:w-4 md:h-4 text-red-500 cursor-pointer hover:scale-110 transition"
                          />
                        )}
                        <Eye
                          size={14}
                          className="md:w-4 md:h-4 text-gray-500 cursor-pointer hover:scale-110 transition"
                        />
                      </div>
                    ) : (
                      cell.value
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center px-3 md:px-4 py-2 md:py-3 border-t text-xs md:text-sm text-gray-500">
        <div className="flex items-center gap-1">
          <button className="px-1.5 md:px-2 py-1 rounded hover:bg-gray-100">›</button>
          {[1, 2, 3].map(n => (
            <button
              key={n}
              className={`px-2 md:px-3 py-1 rounded transition ${n === 1 ? 'bg-gradient-to-l from-[#061f3d] to-[#0b4f86] text-white' : 'hover:bg-gray-100'}`}
            >
              {n}
            </button>
          ))}
          <button className="px-1.5 md:px-2 py-1 rounded hover:bg-gray-100">‹</button>
        </div>
        <span className="text-xs md:text-sm">عرض 1-6 من 678 مستفيد</span>
      </div>

    </div>
  );
};

export default AdminDataTable;