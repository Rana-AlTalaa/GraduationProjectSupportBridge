import { gazaCityOptions } from '../../data/gazaLocations';

const labels = new Map(gazaCityOptions.map((city) => [city.value, city.label]));
const knownLabels = new Set(gazaCityOptions.map((city) => city.label));

const GazaLocationSelect = ({
  value = '',
  onChange,
  name,
  className = '',
  placeholder = 'اختر المدينة أو المحافظة',
  disabled = false,
}) => {
  const normalizedValue = labels.get(value) || value;
  const hasLegacyValue = normalizedValue && !knownLabels.has(normalizedValue);

  return (
    <select
      name={name}
      value={normalizedValue}
      onChange={onChange}
      disabled={disabled}
      className={className}
    >
      <option value="">{placeholder}</option>
      {hasLegacyValue && <option value={normalizedValue}>{normalizedValue}</option>}
      {gazaCityOptions.map((city) => (
        <option key={city.value} value={city.label}>{city.label}</option>
      ))}
    </select>
  );
};

export default GazaLocationSelect;