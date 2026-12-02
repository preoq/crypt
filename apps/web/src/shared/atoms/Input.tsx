import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** The 56px search field with the hard shadow (first-crypt search). */
  tall?: boolean;
}

export function Input({ tall = false, className = '', ...props }: InputProps) {
  return (
    <input
      className={`block w-full border-[1.5px] border-ink bg-surface px-3 placeholder:text-ink-quiet aria-invalid:border-accent ${tall ? 'h-14 text-body shadow-hard' : 'h-12'} ${className}`}
      {...props}
    />
  );
}
