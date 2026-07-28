const AdminExportButtons = () => {
  return (
    <div className="flex items-center justify-end gap-2 md:gap-3" dir="rtl">
      <button className="bg-[#005c4b] text-white px-3 py-1.5 md:px-5 md:py-2 rounded-xl text-xs md:text-sm font-bold hover:bg-[#01463a] transition flex items-center gap-2">
        تصدير pdf
      </button>
      <button className="border-2 border-[#005c4b] text-[#005c4b] px-3 py-1.5 md:px-5 md:py-2 rounded-xl text-xs md:text-sm font-bold hover:bg-[#005c4b] hover:text-white transition flex items-center gap-2">
        تصدير Excel
      </button>
    </div>
  );
};

export default AdminExportButtons;