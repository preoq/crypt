const stripes = 'bg-[repeating-linear-gradient(90deg,var(--color-selection)_0_8px,transparent_8px_12px)]';

/** Organism: the placeholder while the crypt loads, shaped like the title, meta, ask box and two lines. */
export function CryptSkeleton() {
  return (
    <>
      <div className={`mx-auto h-10 w-3/5 ${stripes}`} />
      <div className={`mx-auto my-4 h-3.5 w-[30%] ${stripes}`} />
      <div className="mt-18 mb-2.5 h-16 border-[1.5px] border-dashed border-rule" />
      <div className={`my-2.5 h-3.5 w-[70%] ${stripes}`} />
      <div className={`my-2.5 h-3.5 w-[60%] ${stripes}`} />
    </>
  );
}
