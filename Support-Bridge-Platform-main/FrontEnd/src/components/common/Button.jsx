import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'ui-btn-primary',
  secondary: 'ui-btn-secondary',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  ghost: 'text-[#0b4f86] hover:bg-[#eaf4fd]',
};

const Button = ({ variant = 'primary', loading = false, className = '', children, disabled, type = 'button', ...props }) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={`ui-btn ${variants[variant] || variants.primary} ${className}`}
    {...props}
  >
    {loading && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
    {children}
  </button>
);

export default Button;