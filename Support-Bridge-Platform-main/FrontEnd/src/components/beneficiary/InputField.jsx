const InputField = ({ label, placeholder }) => (
  <div className="flex flex-col gap-1 md:gap-2 mx-1">
    <label className="text-right font-medium text-gray-700 text-sm md:text-base">{label}</label>
    <input
      type="text"
      placeholder={placeholder ?? label}
      dir="ltr"
      className="w-full bg-[#c0d0ce] h-10 md:h-12 rounded-xl px-3 md:px-4 text-left text-sm md:text-base text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-400 placeholder:text-gray-500"
    />
  </div>
);

export default InputField;