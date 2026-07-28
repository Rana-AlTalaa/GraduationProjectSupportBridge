const permissions = [
  { id: 1, label: 'تعديل البيانات الخاصة بها', enabled: true },
  { id: 2, label: 'حذف طلب', enabled: true },
  { id: 3, label: 'تذكير كلمة مرور', enabled: true },
  { id: 4, label: 'التواصل مع المندوب', enabled: true },
  { id: 5, label: 'التواصل مع المؤسسة', enabled: false },
  { id: 6, label: 'إنشاء طلب إضافة', enabled: true },
  { id: 7, label: 'تعديل طلب المستفيد', enabled: false },
  { id: 8, label: 'إنشاء qr code', enabled: false },
  { id: 9, label: 'تصدير تقرير', enabled: true },
  { id: 10, label: 'مشاهدة تقرير الاستلام', enabled: true },
];

const AdminPermissions = ({
  title = 'الصلاحيات للمستفيدين',
  items = permissions,
}) => {
  return (
    <div className="bg-[#d9e2e0] rounded-2xl p-6" dir="rtl">

   {/* Header */}
<div className="bg-[#6FA39C] rounded-t-2xl px-6 py-4 -mx-6 -mt-6 mb-6">
  <h3 className="font-extrabold text-black text-lg text-right">
    {title}
  </h3>
</div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-x-12 gap-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            
            {/* Checkbox */}
            <div
              className={`w-5 h-5 rounded-sm border-2 flex items-center justify-center flex-shrink-0 ${
                item.enabled
                  ? 'bg-[#0b4f86] border-[#0b4f86]'
                  : 'bg-white border-gray-400'
              }`}
            >
              {item.enabled && (
                <span className="text-white text-xs font-bold">✓</span>
              )}
            </div>

            {/* Label */}
            <span className="text-sm font-bold text-gray-800">
              {item.label}
            </span>
          </div>
        ))}
      </div>

    </div>
  );
};

export default AdminPermissions;