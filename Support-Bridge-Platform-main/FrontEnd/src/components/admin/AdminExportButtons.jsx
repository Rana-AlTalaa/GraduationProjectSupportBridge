const AdminExportButtons = () => {
  return (
    <div className="flex items-center justify-end gap-2 md:gap-3" dir="rtl">
      <button className="bg-[#005F54] text-white px-3 py-1.5 md:px-5 md:py-2 rounded-xl text-xs md:text-sm font-bold hover:bg-[#004a41] transition flex items-center gap-2">
        تصدير pdf
      </button>
      <button className="border-2 border-[#005F54] text-[#005F54] px-3 py-1.5 md:px-5 md:py-2 rounded-xl text-xs md:text-sm font-bold hover:bg-[#005F54] hover:text-white transition flex items-center gap-2">
        تصدير Excel
      </button>
    </div>
  );
};

export default AdminExportButtons;