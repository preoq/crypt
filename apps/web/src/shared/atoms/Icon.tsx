/** Thin line icons from the prototype: 20px box, 1.5px stroke, currentColor. Add a path here when a screen needs it. */
const paths = {
  arrowRight: <path d="M4 10h12m-4-4 4 4-4 4" />,
  check: <path d="m4.5 10.5 3.5 3.5 7.5-8" />,
  chevronDown: <path d="m6 8 4 4 4-4" />,
  chevronLeft: <path d="m12 5-5 5 5 5" />,
  chevronUp: <path d="m6 12 4-4 4 4" />,
  close: <path d="m5 5 10 10M15 5 5 15" />,
  command: (
    <path d="M7 7h6v6H7zM7 7H5.5A1.5 1.5 0 1 1 7 5.5V7zm6 0V5.5A1.5 1.5 0 1 1 14.5 7H13zm0 6h1.5a1.5 1.5 0 1 1-1.5 1.5V13zM7 13v1.5A1.5 1.5 0 1 1 5.5 13H7z" />
  ),
  export: <path d="M10 3v9m-3.5-3.5L10 12l3.5-3.5M4 13v3h12v-3" />,
  flip: <path d="M4 8a6 6 0 0 1 11-2l1 1.5M16 12a6 6 0 0 1-11 2L4 12.5M16 4v3.5h-3.5M4 16v-3.5h3.5" />,
  globe: (
    <>
      <circle cx="10" cy="10" r="6.5" />
      <path d="M3.5 10h13M10 3.5c2 2 2.8 4.2 2.8 6.5S12 14.5 10 16.5C8 14.5 7.2 12.3 7.2 10S8 5.5 10 3.5z" />
    </>
  ),
  graph: (
    <>
      <circle cx="10" cy="10" r="1.6" />
      <circle cx="5" cy="5" r="1.4" />
      <circle cx="15" cy="5" r="1.4" />
      <circle cx="5" cy="15" r="1.4" />
      <circle cx="15" cy="15" r="1.4" />
      <path d="m6 6 3 3m5-3-3 3m-5 5 3-3m5 3-3-3" />
    </>
  ),
  home: (
    <>
      <path d="M4 9.5 10 4l6 5.5V16H4z" />
      <path d="M8.5 16v-4h3v4" />
    </>
  ),
  keyboard: (
    <>
      <rect x="3" y="6" width="14" height="9" />
      <path d="M6 9h.5M9 9h.5M12 9h.5M14 9h.5M7 12h6" />
    </>
  ),
  link: <path d="M8.5 11.5l3-3M9 6l1-1a3 3 0 0 1 4.2 4.2l-1 1M11 14l-1 1a3 3 0 0 1-4.2-4.2l1-1" />,
  list: <path d="M7 6h9M7 10h9M7 14h9M4 6h.5M4 10h.5M4 14h.5" />,
  lock: (
    <>
      <rect x="5" y="9" width="10" height="7" />
      <path d="M7 9V7a3 3 0 0 1 6 0v2" />
    </>
  ),
  logout: <path d="M8 4H4v12h4M13 7l3 3-3 3M16 10H8" />,
  more: (
    <>
      <circle cx="5" cy="10" r=".9" fill="currentColor" />
      <circle cx="10" cy="10" r=".9" fill="currentColor" />
      <circle cx="15" cy="10" r=".9" fill="currentColor" />
    </>
  ),
  pen: <path d="M13.5 4.5 15.5 6.5 7.5 14.5 5 15l.5-2.5z" />,
  plus: <path d="M10 4v12M4 10h12" />,
  rename: <path d="M4 15h12M11.5 4.5l2 2-6 6H5.5v-2z" />,
  search: (
    <>
      <circle cx="9" cy="9" r="4.5" />
      <path d="m12.5 12.5 3.5 3.5" />
    </>
  ),
  settings: (
    <>
      <circle cx="10" cy="10" r="2.5" />
      <path d="M10 3v2M10 15v2M3 10h2M15 10h2M5 5l1.4 1.4M13.6 13.6 15 15M5 15l1.4-1.4M13.6 6.4 15 5" />
    </>
  ),
  sidebar: (
    <>
      <rect x="3" y="4" width="14" height="12" />
      <path d="M8 4v12" />
    </>
  ),
  target: (
    <>
      <circle cx="10" cy="10" r="6.5" />
      <circle cx="10" cy="10" r="3" />
      <circle cx="10" cy="10" r=".6" fill="currentColor" />
    </>
  ),
  trash: <path d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10" />,
  upgrade: <path d="M10 16V5m-4 4 4-4 4 4" />,
  vocab: (
    <>
      <path d="M5 4h10v12H5z" />
      <path d="M8 8h4M8 11h4" />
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
