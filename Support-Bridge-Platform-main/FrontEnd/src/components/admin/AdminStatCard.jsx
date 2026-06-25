const AdminStatCard = ({ label, value, unit, color, icon, badge }) => {
  const textColor = color.replace("border", "text");
  const bgColor = color.replace("border", "bg");
  return (
    <div
      className={`bg-white px-4 py-3 rounded-2xl border-r-4 ${color} shadow-sm hover:shadow-md transition-all duration-200 relative flex flex-col justify-between`}
      dir="rtl"
      style={{ width: "280px", height: "120px" }}
    >
      {/* Icon */}
      <div className={`absolute top-3 left-3 p-2 rounded-xl ${bgColor} text-white`}>
        {icon}
      </div>

      {/* Title */}
      <span className="text-base font-bold text-black leading-tight text-right">
        {label}
      </span>

      
      <div className="flex flex-row items-end justify-end gap-2 w-full">
        <span className={`text-xl font-extrabold ${textColor}`}>
          {value}
        </span>
        <span className="text-sm text-gray-600 font-medium">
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