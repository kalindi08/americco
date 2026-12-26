import "./flag.css";

const flags = {
  IN: (
    <svg viewBox="0 0 21 15" focusable="false">
      <rect width="21" height="15" fill="#FF9933" />
      <rect y="5" width="21" height="5" fill="#fff" />
      <rect y="10" width="21" height="5" fill="#138808" />
      <circle
        cx="10.5"
        cy="7.5"
        r="1.7"
        fill="none"
        stroke="#000080"
        strokeWidth="0.45"
      />
      <circle cx="10.5" cy="7.5" r="0.35" fill="#000080" />
    </svg>
  ),
  US: (
    <svg viewBox="0 0 21 15" focusable="false">
      <rect width="21" height="15" fill="#B22234" />
      <rect y="1.15" width="21" height="1.15" fill="#fff" />
      <rect y="3.46" width="21" height="1.15" fill="#fff" />
      <rect y="5.77" width="21" height="1.15" fill="#fff" />
      <rect y="8.08" width="21" height="1.15" fill="#fff" />
      <rect y="10.38" width="21" height="1.15" fill="#fff" />
      <rect y="12.69" width="21" height="1.15" fill="#fff" />
      <rect width="8.4" height="8.08" fill="#3C3B6E" />
    </svg>
  ),
  GB: (
    <svg viewBox="0 0 21 15" focusable="false">
      <rect width="21" height="15" fill="#012169" />
      <path d="M0 0 L21 15 M21 0 L0 15" stroke="#fff" strokeWidth="3" />
      <path d="M0 0 L21 15 M21 0 L0 15" stroke="#C8102E" strokeWidth="1.2" />
      <path d="M10.5 0 V15 M0 7.5 H21" stroke="#fff" strokeWidth="5" />
      <path d="M10.5 0 V15 M0 7.5 H21" stroke="#C8102E" strokeWidth="3" />
    </svg>
  ),
  SG: (
    <svg viewBox="0 0 21 15" focusable="false">
      <rect width="21" height="15" fill="#fff" />
      <rect width="21" height="7.5" fill="#EF3340" />
      <circle cx="5.1" cy="3.75" r="2.15" fill="#fff" />
      <circle cx="5.85" cy="3.75" r="1.7" fill="#EF3340" />
      <circle cx="8.3" cy="2.35" r="0.38" fill="#fff" />
      <circle cx="9.35" cy="3.15" r="0.38" fill="#fff" />
      <circle cx="9.35" cy="4.4" r="0.38" fill="#fff" />
      <circle cx="8.3" cy="5.15" r="0.38" fill="#fff" />
      <circle cx="7.35" cy="3.75" r="0.38" fill="#fff" />
    </svg>
  ),
  KE: (
    <svg viewBox="0 0 21 15" focusable="false">
      <rect width="21" height="15" fill="#fff" />
      <rect width="21" height="4.3" fill="#000" />
      <rect y="5.15" width="21" height="4.7" fill="#BB0000" />
      <rect y="10.7" width="21" height="4.3" fill="#006600" />
      <ellipse
        cx="10.5"
        cy="7.5"
        rx="1.55"
        ry="2.35"
        fill="#BB0000"
        stroke="#fff"
        strokeWidth="0.45"
      />
    </svg>
  ),
} as const;

export type FlagIso = keyof typeof flags;

export function CountryFlag({ iso2 }: { iso2: string }) {
  const code = iso2.toUpperCase();
  if (!(code in flags)) return null;
  return (
    <span className="country-flag" aria-hidden="true">
      {flags[code as FlagIso]}
    </span>
  );
}
