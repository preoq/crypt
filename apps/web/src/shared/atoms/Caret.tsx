/** Atom: the small blinking block shown while something is in progress. Stops under reduced motion. */
export function Caret() {
  return <span aria-hidden="true" className="inline-block h-3 w-[7px] animate-caret bg-ink align-text-bottom" />;
}
