import { ReactNode } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

export interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'error' | 'outline';
  size?: 'default' | 'icon';
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'default',
  children,
  className = '',
  style,
  ...props
}: ButtonProps) {
  const baseStyle =
    size === 'icon'
      ? 'flex items-center justify-center rounded-[10px] cursor-pointer transition-colors duration-200 shrink-0'
      : 'flex items-center justify-center gap-2 h-[52px] px-7 rounded-[10px] font-serif text-[16px] font-bold tracking-wide cursor-pointer transition-[background-color,border-color,color,filter] duration-200 disabled:opacity-50 disabled:cursor-not-allowed';

  if (size === 'icon') {
    return (
      <motion.button
        className={`${baseStyle} ${className}`}
        style={style}
        whileTap={props.disabled ? undefined : { scale: 0.95 }}
        {...props}
      >
        {children}
      </motion.button>
    );
  }

  const hasCustomBg = /\bbg-(?!transparent\b)/.test(className);
  const hasInlineBg = Boolean(
    style && 'backgroundColor' in style && style.backgroundColor,
  );

  // Variant styles — darken smoothly on hover (no white wipe animation)
  const variantClasses: Record<string, string> = {
    primary:
      'bg-[var(--color-background-primary-default,#E992B4)] enabled:hover:bg-[var(--color-background-primary-dark,#DE5D8F)] border-2 border-[var(--color-background-primary-default,#E992B4)] enabled:hover:border-[var(--color-background-primary-dark,#DE5D8F)] text-white',
    secondary:
      'bg-[var(--color-background-secondary-default,#F8C135)] enabled:hover:bg-[#E2B030] border-2 border-[var(--color-background-secondary-default,#F8C135)] enabled:hover:border-[#E2B030] text-white',
    error:
      'bg-[var(--color-background-error-default,#EE4F72)] enabled:hover:bg-[var(--color-background-error-dark,#EA234F)] border-2 border-[var(--color-background-error-default,#EE4F72)] enabled:hover:border-[var(--color-background-error-dark,#EA234F)] text-white',
    outline:
      'bg-[#E992B4] enabled:hover:bg-[#DE5D8F] border-2 border-[#E992B4] enabled:hover:border-[#DE5D8F] text-white',
  };

  const resolvedVariantClass = hasInlineBg
    ? 'text-white border-2 border-transparent enabled:hover:brightness-90'
    : hasCustomBg
      ? ''
      : (variantClasses[variant] ?? variantClasses.primary);

  return (
    <motion.button
      className={`${baseStyle} ${resolvedVariantClass} ${className}`}
      style={style}
      whileTap={props.disabled ? undefined : { scale: 0.97 }}
      {...props}
    >
      <span className="flex items-center gap-2">
        {children}
      </span>
    </motion.button>
  );
}
