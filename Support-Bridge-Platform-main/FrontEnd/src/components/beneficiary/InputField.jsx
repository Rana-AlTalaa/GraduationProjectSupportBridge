const InputField = ({ label, placeholder }) => (
  <div className="flex flex-col gap-1 md:gap-2 mx-1">
    <label className="text-right font-medium text-gray-700 text-sm md:text-base">{label}</label>
    <input
      type="text"
      placeholder={placeholder ?? label}
      dir="ltr"
      className="ui-field h-10 px-3 text-left text-sm placeholder:text-gray-400 md:h-12 md:px-4 md:text-base"
    />
  </div>
);

export default InputField;