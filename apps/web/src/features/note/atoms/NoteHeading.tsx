import type { HTMLAttributes, Ref } from 'react';

/** Atom: a section heading on the note page ("Linked", "Source"): bold ink caps with a heading's em margins. */
export function NoteHeading({ className = '', ...props }: HTMLAttributes<HTMLHeadingElement> & { ref?: Ref<HTMLHeadingElement> }) {
  return <h2 className={`my-[0.83em] text-label font-bold uppercase ${className}`} {...props} />;
}
