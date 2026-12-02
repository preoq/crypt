import type { HTMLAttributes } from 'react';

/** Atom: an error message in accent text, under a field or a control. */
export function ErrorText({ className = '', ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`text-xs leading-normal text-accent ${className}`} {...props} />;
}
