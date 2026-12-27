/** Outline icons from Lucide (ISC), stored inline so nothing extra is loaded. */
const paths = {
  down: ["M12 5v14", "m19 12-7 7-7-7"],
  up: ["M12 19V5", "m5 12 7-7 7 7"],
  out: ["M7 17 17 7", "M8 7h9v9"],
  mail: ["M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z", "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"],
  copy: ["M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z", "M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"],
  check: ["M20 6 9 17l-5-5"],
  plus: ["M5 12h14", "M12 5v14"],
  close: ["m7 7 10 10", "M17 7 7 17"],
  edit: ["M21.17 6.81a2.82 2.82 0 0 0-3.98-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5Z", "m15 5 4 4"],
  eye: ["M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0", "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6"],
  send: ["M14.54 21.69a.5.5 0 0 0 .94-.03l6.5-19a.5.5 0 0 0-.64-.63l-19 6.5a.5.5 0 0 0-.02.93l7.93 3.18a2 2 0 0 1 1.11 1.11Z", "m21.85 2.15-10.94 10.94"],
  user: ["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", "M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8"],
  message: ["M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z", "M8 8h8", "M8 12h5"],
  github: ["M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4", "M9 18c-4.51 2-5-2-7-2"],
  linkedin: ["M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z", "M2 9h4v12H2Z", "M4 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4"],
};
export type IconName = keyof typeof paths;

export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg className={`icon icon-${name} ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      {/* Two copies: on hover one rolls out of the frame as the other rolls in. */}
      {["now", "next"].map((copy) => (
        <g key={copy} className={`icon-${copy}`}>{paths[name].map((d) => <path key={d} d={d} />)}</g>
      ))}
    </svg>
  );
}

/** Button text that rolls up to a second copy of itself on hover. */
export function Roll({ children }: { children: string }) {
  return <span className="roll"><span data-text={children}>{children}</span></span>;
}

/** The block "A" from the hero, as a flat mark. */
export function Mark() {
  return (
    <svg className="mark" viewBox="4 4 24 24" aria-hidden="true">
      <path fill="currentColor" d="M13 6h6v4h-6zM10 10h5v5h-5zM17 10h5v5h-5zM7 21h5v5H7zM20 21h5v5h-5zM8 15h5v6H8zM19 15h5v6h-5z" />
      <path className="mark-bar" d="M13 16h6v4h-6z" />
    </svg>
  );
}
