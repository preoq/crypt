import type { ButtonHTMLAttributes } from 'react';

const variants = {
  solid: 'border-[1.5px] border-ink bg-ink px-3 py-2 text-paper',
  outline: 'border-[1.5px] border-ink px-3 py-1',
  link: 'text-ink-quiet underline',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
}

export function Button({ variant = 'outline', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`text-xs tracking-[0.12em] uppercase disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
