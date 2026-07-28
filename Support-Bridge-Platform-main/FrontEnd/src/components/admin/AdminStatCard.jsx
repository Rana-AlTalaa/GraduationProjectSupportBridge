const AdminStatCard = ({ label, value, unit, color, icon, badge }) => {
  const textColor = color.replace("border", "text");
  const bgColor = color.replace("border", "bg");
  return (
    <div
      className={`bg-white w-full min-w-0 min-h-[112px] px-4 py-3 rounded-2xl border-r-4 ${color} shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 relative flex flex-col justify-between`}
      dir="rtl"

    >
      {/* Icon */}
      <div className={`absolute top-3 left-3 p-2 rounded-xl ${bgColor} text-white`}>
        {icon}
      </div>

      {/* Title */}
      <span className="min-w-0 pl-12 text-sm font-bold leading-snug text-gray-900 sm:text-base">
        {label}
      </span>

      
      <div className="flex w-full min-w-0 flex-row items-end gap-2 pt-5">
        <span className={`text-xl font-extrabold ${textColor}`}>
          {value}
        </span>
        <span className="min-w-0 truncate text-xs font-medium text-gray-600 sm:text-sm">
          {unit}
        </span>
      </div>

      {/* Badge */}
      {badge && (
        <span className="absolute bottom-2 right-2 text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </div>
  );
};

export default AdminStatCard;