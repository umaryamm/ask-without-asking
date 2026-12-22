import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'quiet' | 'danger' | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Sizes follow Fitts's law: primary actions are large (≥ 48px tall),
 * and nothing interactive is smaller than 40px (WCAG 2.5.8 asks for 24px).
 */
const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-3.5 text-sm gap-1.5 rounded-md',
  md: 'min-h-12 px-5 text-[0.95rem] gap-2 rounded-lg',
  lg: 'min-h-14 px-7 text-base gap-2.5 rounded-lg',
};

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-800 text-white shadow-sm hover:bg-primary-700 active:bg-primary-900 disabled:bg-primary-200 disabled:text-primary-800/60',
  secondary:
    'bg-surface text-primary-800 border border-line-strong shadow-xs hover:border-primary-200 hover:bg-primary-50 active:bg-primary-100',
  ghost: 'text-primary-800 hover:bg-primary-50 active:bg-primary-100',
  quiet: 'text-ink-muted hover:text-ink hover:bg-paper-deep',
  /** For dark surfaces such as the privacy band. */
  inverse: 'bg-white text-primary-900 shadow-sm hover:bg-lavender-50 active:bg-lavender-100',
  danger: 'bg-surface text-danger-700 border border-danger-700/30 hover:bg-danger-50',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', extra?: string) {
  return cn(
    'inline-flex select-none items-center justify-center font-semibold whitespace-nowrap',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out',
    'active:translate-y-px disabled:cursor-not-allowed disabled:active:translate-y-0',
    SIZES[size],
    VARIANTS[variant],
    extra,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconRight?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, icon, iconRight, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={buttonClasses(variant, size, className)} {...rest}>
      {icon}
      {children}
      {iconRight}
    </button>
  );
});

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconRight?: ReactNode;
}

export function ButtonLink({ variant, size, icon, iconRight, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className as string)} {...rest}>
      {icon}
      {children}
      {iconRight}
    </Link>
  );
}
