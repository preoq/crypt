import type { ButtonHTMLAttributes, Ref } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name; the icon itself is hidden from assistive tech. */
  label: string;
  ref?: Ref<HTMLButtonElement>;
}

/** Atom: a 32px square button holding one icon. */
export function IconButton({ label, className = '', type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={`inline-grid size-8 flex-none place-items-center transition-colors duration-150 hover:bg-selection ${className}`}
      {...props}
    />
  );
}
