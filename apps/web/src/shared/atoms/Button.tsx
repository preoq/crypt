import type { ButtonHTMLAttributes, Ref } from 'react';

const base =
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap text-label-l font-medium uppercase no-underline transition-[translate,background-color,color] duration-150 aria-busy:pointer-events-none aria-busy:text-transparent aria-busy:after:absolute aria-busy:after:h-3.5 aria-busy:after:w-2 aria-busy:after:animate-caret';

const variants = {
  solid:
    'border-[1.5px] border-ink bg-ink text-paper enabled:hover:bg-ink/90 enabled:active:translate-x-px enabled:active:translate-y-px disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled aria-busy:after:bg-paper',
  outline: 'border-[1.5px] border-ink hover:bg-surface active:bg-selection aria-busy:after:bg-ink',
  ghost: 'text-ink-quiet hover:text-ink',
  danger: 'border-[1.5px] border-accent bg-accent text-paper',
};

const sizes = { md: 'h-12', sm: 'h-9' };

type Variant = keyof typeof variants;
type Size = keyof typeof sizes;

/** Button classes, for a link that looks like a button. */
export function buttonClass(variant: Variant = 'outline', size: Size = 'md') {
  const padding = variant === 'ghost' ? 'px-2' : size === 'sm' ? 'px-4' : 'px-6';
  return `${base} ${sizes[size]} ${padding} ${variants[variant]}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({ variant = 'outline', size = 'md', className = '', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}
