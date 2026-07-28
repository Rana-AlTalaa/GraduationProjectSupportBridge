import { ChevronDown } from 'lucide-react';

const SelectField = ({ label, placeholder }) => (
  <div className="flex flex-col gap-1 md:gap-2 relative">
    <label className="text-right font-medium text-gray-700 text-sm md:text-base">{label}</label>
    <div className="relative">
      <input
        type="text"
        readOnly
        placeholder={placeholder}
        className="ui-field h-10 cursor-pointer px-3 text-sm placeholder:text-gray-400 md:h-12 md:px-4 md:text-base"
      />
      <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-800" size={18} />
    </div>
  </div>
);

export default SelectField;