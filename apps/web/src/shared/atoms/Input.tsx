import type { InputHTMLAttributes } from 'react';

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`w-full border-[1.5px] border-ink bg-surface px-3 py-2 ${className}`} {...props} />;
}
