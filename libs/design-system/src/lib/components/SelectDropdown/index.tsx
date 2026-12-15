import { ChevronDown } from 'lucide-react';

export interface SelectDropdownOption {
  value: string;
  label: string;
}

export interface SelectDropdownProps {
  label?: string;
  value: string;
  options: SelectDropdownOption[];
  placeholder?: string;
  placeholderValue?: string;
  onChange: (value: string) => void;
  id?: string;
  width?: number | string;
  className?: string;
  selectClassName?: string;
  ariaLabel?: string;
}

/**
 * Unified Dropdown matching the Credit Tracking page spec:
 * white background, 2px solid #8B8B8C, 8px radius, 40px height, ChulaCharasNew font.
 */
export function SelectDropdown({
  label,
  value,
  options,
  placeholder,
  placeholderValue = '',
  onChange,
  id,
  width,
  className = '',
  selectClassName = '',
  ariaLabel,
}: SelectDropdownProps) {
  const isEmpty = Boolean(placeholder && (!value || value === placeholderValue));

  return (
    <div
      className={`flex flex-col gap-[6px] ${className}`}
      style={{
        width: width ?? undefined,
        maxWidth: '100%',
        minWidth: width ? undefined : '180px',
      }}
    >
      {label && (
        <label
          htmlFor={id}
          className="text-black leading-[24px] truncate"
          style={{
            fontFamily: 'ChulaCharasNew, sans-serif',
            fontSize: '18px',
            fontWeight: 400,
          }}
        >
          {label}
        </label>
      )}

      <div className="relative w-full">
        <select
          id={id}
          aria-label={ariaLabel || label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full h-[40px] pl-[18px] pr-10 bg-white appearance-none outline-none cursor-pointer transition-colors focus:border-[#DE5D8F] truncate ${selectClassName}`}
          style={{
            border: '2px solid #8B8B8C',
            borderRadius: '8px',
            fontFamily: 'ChulaCharasNew, sans-serif',
            fontSize: '20px',
            fontWeight: 400,
            lineHeight: '28px',
            color: isEmpty ? '#99999A' : '#000000',
          }}
        >
          {placeholder && (
            <option value={placeholderValue} style={{ color: '#99999A' }}>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              style={{ color: '#000000' }}
            >
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ width: 24, height: 24, color: '#99999A' }}
        />
      </div>
    </div>
  );
}
