import type { ButtonHTMLAttributes } from 'react';

const variants = {
  solid:
    "relative inline-flex h-12 items-center justify-center gap-2 border-[1.5px] border-ink bg-ink px-6 whitespace-nowrap text-paper transition-[translate,background-color] duration-150 enabled:hover:bg-ink/90 enabled:active:translate-x-px enabled:active:translate-y-px disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled aria-busy:pointer-events-none aria-busy:text-transparent aria-busy:after:absolute aria-busy:after:h-3.5 aria-busy:after:w-2 aria-busy:after:animate-caret aria-busy:after:bg-paper",
  outline: 'border-[1.5px] border-ink px-3 py-1 disabled:opacity-60',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
}

export function Button({ variant = 'outline', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`text-label-l font-medium uppercase ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
