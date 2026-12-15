import React from 'react';
import cuBadgeImg from '../../assets/cu-login-badge.png';

type CULoginButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export function CULoginButton({
  className = '',
  children = 'เข้าสู่ระบบ',
  ...props
}: CULoginButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex flex-row flex-nowrap items-center justify-center bg-white hover:bg-[#F5F5F6] border border-[#ECECEC] rounded-[8px] shadow-[0px_4px_4px_rgba(0,0,0,0.25)] cursor-pointer transition-colors active:scale-95 shrink-0 whitespace-nowrap h-[35px] px-3 gap-2 ${className}`}
      {...props}
    >
      <span
        className="text-[#404041] text-[14px] font-bold leading-[18px] tracking-normal whitespace-nowrap"
        style={{
          fontFamily:
            'var(--typography-mobile-body-lg-font-family, ChulaCharasNew, sans-serif)',
        }}
      >
        {children}
      </span>
      <img
        src={cuBadgeImg}
        alt="CU"
        className="h-[18px] w-auto object-contain shrink-0 pointer-events-none select-none"
      />
    </button>
  );
}
