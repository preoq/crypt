import type { ButtonHTMLAttributes } from 'react';

const base =
  'relative inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap transition-[translate,background-color,color] duration-150 aria-busy:pointer-events-none aria-busy:text-transparent aria-busy:after:absolute aria-busy:after:h-3.5 aria-busy:after:w-2 aria-busy:after:animate-caret';

const variants = {
  solid:
    'border-[1.5px] border-ink bg-ink px-6 text-paper enabled:hover:bg-ink/90 enabled:active:translate-x-px enabled:active:translate-y-px disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled aria-busy:after:bg-paper',
  outline: 'border-[1.5px] border-ink px-6 hover:bg-surface active:bg-selection aria-busy:after:bg-ink',
  ghost: 'px-2 text-ink-quiet hover:text-ink',
  danger: 'border-[1.5px] border-accent bg-accent px-6 text-paper',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
}

export function Button({ variant = 'outline', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`text-label-l font-medium uppercase ${base} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
