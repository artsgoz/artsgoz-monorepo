// packages/design-system/src/lib/components/SearchInput/index.tsx
import React, { useState } from 'react';
import { Search, ListFilter, X } from 'lucide-react';

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  inputClassName?: string;
  /** 'default' = compact navbar bar (296 x 41px). 'lg' = Figma standard full-width bar (100% x 55px). */
  size?: 'default' | 'lg';
  /** Optional clear callback (renders a clear X button when value is non-empty). */
  onClear?: () => void;
  /** Optional search icon click callback. */
  onSearch?: () => void;
}

export function SearchInput({
  className = '',
  inputClassName = '',
  size = 'default',
  onClear,
  onSearch,
  value,
  ...props
}: SearchInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const isLg = size === 'lg';
  const hasValue = typeof value === 'string' && value.length > 0;

  return (
    <div
      className={`box-border flex flex-row items-center bg-[#FFFFFF] transition-colors duration-200 ${
        isLg ? 'w-full min-w-0' : 'shrink-0'
      } ${className}`}
      style={{
        width: isLg ? '100%' : '296px',
        height: isLg ? '55px' : '41px',
        padding: isLg ? '0 24px' : '0 14px',
        gap: isLg ? '16px' : '12px',
        borderRadius: '9999px',
        border: isFocused
          ? `${isLg ? '2px' : '1px'} solid #545455`
          : `${isLg ? '2px' : '1px'} solid #8B8B8C`,
      }}
    >
      <input
        type="text"
        value={value}
        className={`flex-1 self-stretch bg-transparent border-none min-w-0 text-[16px] font-normal leading-normal placeholder:text-[#CA5582] ${inputClassName}`}
        style={{
          color: '#CA5582',
          outline: 'none',
          fontFamily: "'Inter', 'ChulaCharasNew', 'Noto Sans Thai', sans-serif",
        }}
        onFocus={(e) => {
          setIsFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          props.onBlur?.(e);
        }}
        {...props}
      />

      {hasValue && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="shrink-0 flex items-center justify-center border-none bg-transparent text-[#8B8B8C] hover:text-[#33363F] cursor-pointer p-0.5 transition-colors"
          aria-label="Clear search"
        >
          <X size={16} strokeWidth={2} />
        </button>
      )}

      {onSearch ? (
        <button
          type="button"
          onClick={onSearch}
          className="shrink-0 flex items-center justify-center border-none bg-transparent cursor-pointer p-0 text-[#33363F] hover:text-[#CA5582] transition-colors"
          aria-label="Search"
        >
          <Search size={20} strokeWidth={2} />
        </button>
      ) : (
        <Search
          size={20}
          color="#33363F"
          strokeWidth={2}
          className="shrink-0"
        />
      )}
    </div>
  );
}

export interface SearchFilterButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isOpen?: boolean;
  activeCount?: number;
}

export function SearchFilterButton({
  isOpen = false,
  activeCount: _activeCount,
  className = '',
  style,
  ...props
}: SearchFilterButtonProps) {
  return (
    <button
      type="button"
      className={`relative box-border flex flex-row items-center justify-center shrink-0 border-none cursor-pointer transition-all duration-150 active:scale-95 ${
        isOpen
          ? 'bg-[#DE5D8F] ring-2 ring-[#F5CDDC]'
          : 'bg-[#E57DA5] hover:bg-[#DE5D8F]'
      } ${className}`}
      style={{
        width: '48px',
        height: '48px',
        padding: '12px',
        borderRadius: '8px',
        ...style,
      }}
      {...props}
    >
      <ListFilter size={24} color="#FFFFFF" strokeWidth={2} />
    </button>
  );
}

