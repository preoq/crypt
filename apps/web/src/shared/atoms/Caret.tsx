const sizes = {
  /** Beside a short status line. */
  small: 'h-3 w-[7px]',
  /** At the end of running text, scaled to its font (the answer). */
  text: 'h-[1.15em] w-[0.55em]',
};

/** Atom: the blinking block shown while something is in progress. Stops under reduced motion. */
export function Caret({ size = 'small' }: { size?: keyof typeof sizes }) {
  return <span aria-hidden="true" className={`inline-block ${sizes[size]} animate-caret bg-ink align-text-bottom`} />;
}
