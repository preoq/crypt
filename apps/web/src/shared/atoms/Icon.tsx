/** Thin line icons from the prototype: 20px box, 1.5px stroke, currentColor. Add a path here when a screen needs it. */
const paths = {
  check: <path d="m4.5 10.5 3.5 3.5 7.5-8" />,
  close: <path d="m5 5 10 10M15 5 5 15" />,
  lock: (
    <>
      <rect x="5" y="9" width="10" height="7" />
      <path d="M7 9V7a3 3 0 0 1 6 0v2" />
    </>
  ),
};

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
      className="inline flex-none align-baseline"
    >
      {paths[name]}
    </svg>
  );
}
