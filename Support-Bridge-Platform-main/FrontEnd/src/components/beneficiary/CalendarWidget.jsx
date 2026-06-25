import { ChevronDown, ChevronRight, ChevronLeft } from 'lucide-react';

const CalendarWidget = () => (
  <div className="bg-[#8caeab] rounded-xl w-full max-w-[220px] sm:w-[220px] shadow-lg text-[10px] overflow-hidden">
    <div className="p-2 border-b border-white/20 flex justify-between items-center text-teal-900 font-bold">
      <ChevronDown size={14} />
      <span>2023</span>
    </div>
    <div className="p-2 flex justify-between items-center text-teal-800">
      <ChevronLeft size={14} />
      <span className="font-bold">مارس</span>
      <ChevronRight size={14} />
    </div>
    <div className="grid grid-cols-7 gap-1 p-2 text-center text-teal-900">
      {['خ', 'ج', 'س', 'أ', 'ن', 'ث', 'أ'].map((d, i) => (
        <span key={i} className="opacity-50">{d}</span>
      ))}
      {Array.from({ length: 31 }, (_, i) => (
        <span key={i} className={`p-1 rounded ${i + 1 === 10 ? 'bg-teal-900 text-white' : ''}`}>
          {i + 1}
        </span>
      ))}
    </div>
  </div>
);

export default CalendarWidget;