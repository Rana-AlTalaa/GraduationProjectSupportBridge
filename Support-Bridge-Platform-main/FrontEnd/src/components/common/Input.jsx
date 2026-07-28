import { forwardRef } from 'react';

const Input = forwardRef(function Input({ label, error, hint, className = '', id, ...props }, ref) {
  const inputId = id || props.name;
  const descriptionId = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && <label htmlFor={inputId} className="text-sm font-bold text-[#143a5c]">{label}</label>}
      <input
        ref={ref}
        id={inputId}
        className={`ui-field px-3.5 text-sm placeholder:text-gray-400 ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''} ${className}`}
        aria-invalid={Boolean(error)}
        aria-describedby={descriptionId}
        {...props}
      />
      {error ? (
        <p id={descriptionId} className="text-xs font-semibold text-red-600">{error}</p>
      ) : hint ? (
        <p id={descriptionId} className="text-xs text-[#60758a]">{hint}</p>
      ) : null}
    </div>
  );
});

export default Input;