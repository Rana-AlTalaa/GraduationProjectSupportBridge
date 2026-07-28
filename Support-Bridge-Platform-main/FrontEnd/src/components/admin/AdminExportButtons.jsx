const AdminExportButtons = () => {
  return (
    <div className="flex items-center justify-end gap-2 md:gap-3" dir="rtl">
      <button className="ui-btn ui-btn-primary px-3 py-1.5 text-xs md:px-5 md:py-2 md:text-sm">
        تصدير pdf
      </button>
      <button className="ui-btn ui-btn-secondary px-3 py-1.5 text-xs md:px-5 md:py-2 md:text-sm">
        تصدير Excel
      </button>
    </div>
  );
};

export default AdminExportButtons;