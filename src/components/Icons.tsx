const base = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const Back = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" strokeWidth="3" aria-hidden="true" {...base}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
export const Arrow = ({ size = 32 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="3" aria-hidden="true" {...base}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
/** `off`: an empty star (a star not earned yet). */
export const Star = ({ size = 26, off = false }: { size?: number; off?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"
      fill={off ? "#FFFFFF" : "#FFB800"}
      stroke={off ? "#8A93AD" : "#1E2A4A"}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);
export const Gift = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M4 10h16v11H4zM2 6h20v4H2zM12 6v15"
      fill="#E8457A"
      stroke="#1E2A4A"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);
export const Gear = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true" {...base}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
  </svg>
);
export const Camera = ({ size = 84 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true" {...base}>
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);
export const Bulb = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true" {...base}>
    <path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z" />
  </svg>
);
export const Check = ({ size = 90 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="3.5" aria-hidden="true" {...base}>
    <path d="M5 12.5l4.5 4.5L19 7" />
  </svg>
);
export const TopicIcon = ({ d }: { d: string }) => (
  <svg width="60" height="60" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true" {...base}>
    <path d={d} />
  </svg>
);
