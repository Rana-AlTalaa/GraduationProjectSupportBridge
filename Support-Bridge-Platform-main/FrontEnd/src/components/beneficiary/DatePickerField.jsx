import { useState } from 'react';
import { ChevronDown, ChevronRight, ChevronLeft } from 'lucide-react';

const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const days = ['ح', 'ن', 'ث', 'أ', 'خ', 'ج', 'س'];

const toArabicNumerals = (num) =>
  String(num).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

const DatePickerField = ({ label }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(2);
  const [currentYear, setCurrentYear] = useState(2023);
  const [selectedDate, setSelectedDate] = useState('');

  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();

  const handleSelectDay = (day) => {
    const date = `${toArabicNumerals(day)} ${months[currentMonth]} ${toArabicNumerals(currentYear)}`;
    setSelectedDate(date);
    setIsOpen(false);
  };

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(currentYear - 1); }
    else setCurrentMonth(currentMonth - 1);
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(currentYear + 1); }
    else setCurrentMonth(currentMonth + 1);
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);

  return (
    <div className="flex flex-col gap-1 md:gap-2 relative">
      <label className="text-right font-medium text-gray-700 text-sm md:text-base">{label}</label>
      <div
        className="relative cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="w-full bg-[#c0d0ce] h-10 md:h-12 rounded-xl px-3 md:px-4 flex items-center justify-between text-gray-700">
          <ChevronDown className="text-teal-800" size={18} />
          <span className={`text-sm md:text-base ${selectedDate ? 'text-gray-800' : 'text-gray-500'}`}>
            {selectedDate || 'يوم / شهر / سنة'}
          </span>
        </div>
      </div>

      {isOpen && (
        <div className="absolute top-full right-0 bg-[#8caeab] rounded-xl w-full shadow-xl z-50 overflow-hidden mt-1">

          
          <div className="p-2 border-b border-white/20 flex justify-between items-center text-teal-900 font-bold">
            <ChevronDown size={14} onClick={() => setCurrentYear(currentYear - 1)} className="cursor-pointer" />
            <span className="text-xs md:text-sm">{toArabicNumerals(currentYear)}</span>
            <ChevronDown size={14} onClick={() => setCurrentYear(currentYear + 1)} className="cursor-pointer rotate-180" />
          </div>

          
          <div className="p-2 flex justify-between items-center text-teal-800">
            <ChevronLeft size={14} onClick={nextMonth} className="cursor-pointer" />
            <span className="font-bold text-xs md:text-sm">{months[currentMonth]}</span>
            <ChevronRight size={14} onClick={prevMonth} className="cursor-pointer" />
          </div>

          
          <div className="grid grid-cols-7 gap-1 px-2 text-center text-teal-900 text-[10px] md:text-xs">
            {days.map((d, i) => (
              <span key={i} className="opacity-50 py-1">{d}</span>
            ))}
          </div>

          
          <div className="grid grid-cols-7 gap-1 p-2 text-center text-teal-900 text-[10px] md:text-xs">
            {Array.from({ length: firstDay }).map((_, i) => <span key={i} />)}
            {Array.from({ length: daysInMonth }, (_, i) => (
              <span
                key={i}
                onClick={() => handleSelectDay(i + 1)}
                className="p-1 rounded cursor-pointer hover:bg-teal-700 hover:text-white transition-colors"
              >
                {toArabicNumerals(i + 1)}
              </span>
            ))}
          </div>

        </div>
      )}
    </div>
  );
};

export default DatePickerField;