import type { InputHTMLAttributes } from 'react';

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`block h-12 w-full border-[1.5px] border-ink bg-surface px-3 placeholder:text-ink-quiet aria-invalid:border-accent ${className}`}
      {...props}
    />
  );
}
