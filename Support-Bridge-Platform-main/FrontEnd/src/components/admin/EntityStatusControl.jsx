import { useEffect, useState } from 'react';

const EntityStatusControl = ({ value = '', options, onSave, saving = false }) => {
  const [selected, setSelected] = useState(value);

  useEffect(() => setSelected(value), [value]);

  return (
    <div className="mt-4 flex flex-wrap items-end justify-end gap-2">
      <label className="min-w-44 text-right text-xs font-bold text-slate-600">
        تغيير الحالة
        <select
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-800 outline-none focus:border-[#0088A5]"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
      <button
        type="button"
        disabled={saving || !selected || selected === value}
        onClick={() => onSave(selected)}
        className="rounded-xl bg-gradient-to-l from-[#0088A5] to-[#03947C] px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? 'جاري التحديث...' : 'تحديث الحالة'}
      </button>
    </div>
  );
};

export default EntityStatusControl;