import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const DropdownField = ({ label, options, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState('');

  return (
    <div className="flex flex-col gap-1 md:gap-2 relative mx-1">
      <label className="text-right font-medium text-gray-700 text-sm md:text-base">{label}</label>
      <div
        className="relative cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="w-full bg-[#c9d8e6] h-10 md:h-12 rounded-xl px-3 md:px-4 flex items-center justify-between text-gray-700">
          <ChevronDown className="text-blue-800" size={18} />
          <span className={`text-sm md:text-base ${selected ? 'text-gray-800' : 'text-gray-500'}`}>
            {selected || placeholder || ''}
          </span>
        </div>

        {isOpen && (
          <div className="absolute top-full right-0 w-full bg-white rounded-xl shadow-xl z-50 overflow-hidden mt-1">
            {options.map((option, i) => (
              <div
                key={i}
                onClick={() => { setSelected(option); setIsOpen(false); }}
                className={`px-3 md:px-4 py-2 text-right cursor-pointer hover:bg-blue-50 text-gray-700 text-sm md:text-base
                  ${selected === option ? 'bg-blue-600 text-white hover:bg-blue-600' : ''}`}
              >
                {option}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DropdownField;