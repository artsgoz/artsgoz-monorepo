import { ButtonHTMLAttributes, ReactNode } from 'react';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  size?: 'sm' | 'md';
}

export function IconButton({
  icon,
  size = 'md',
  className = '',
  ...props
}: IconButtonProps) {
  const sizeClass =
    size === 'sm'
      ? 'w-[32px] h-[32px] p-0'
      : 'w-[48px] h-[48px] p-[12px]';
  const innerClass = size === 'sm' ? 'w-[16px] h-[16px]' : 'w-[24px] h-[24px]';

  return (
    <button
      className={`flex justify-center items-center gap-[8px] aspect-square rounded-[9999px] shrink-0 transition-colors cursor-pointer bg-[#E992B4] text-white hover:bg-[#DE5D8F] active:scale-95 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed disabled:active:scale-100 ${sizeClass} ${className}`}
      {...props}
    >
      <div className={`flex justify-center items-center shrink-0 ${innerClass}`}>
        {icon}
      </div>
    </button>
  );
}
