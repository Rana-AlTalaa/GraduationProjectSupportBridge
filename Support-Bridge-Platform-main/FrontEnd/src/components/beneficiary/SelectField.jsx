import { ChevronDown } from 'lucide-react';

const SelectField = ({ label, placeholder }) => (
  <div className="flex flex-col gap-1 md:gap-2 relative">
    <label className="text-right font-medium text-gray-700 text-sm md:text-base">{label}</label>
    <div className="relative">
      <input
        type="text"
        readOnly
        placeholder={placeholder}
        className="w-full bg-[#c0d0ce] h-10 md:h-12 rounded-xl px-3 md:px-4 text-sm md:text-base text-gray-700 cursor-pointer focus:outline-none placeholder:text-gray-500"
      />
      <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-800" size={18} />
    </div>
  </div>
);

export default SelectField;