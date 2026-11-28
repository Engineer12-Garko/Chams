type IconProps = {
  size?: number;
};

/** Gold disc and leaf used as the Charms mark on the welcome hero. */
export function Mark({ size = 34 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 35" aria-hidden="true">
      <circle cx="17" cy="17.5" r="16.5" fill="#e8b931" />
      <path d="M17 26V11" stroke="#1f5d3a" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M17 19c0-4-5-6-7-4 2 0 5 1.2 7 4z" fill="#1f5d3a" />
      <path d="M17 16c0-4 5.5-6 7.5-4-2.2.2-5.2 1.6-7.5 4z" fill="#145232" />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        d="M11.5 3.5 6 9l5.5 5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Chevron() {
  return (
    <svg className="chev" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        d="M6.5 3.5 12 9l-5.5 5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <path
        d="M6 14.5 11.5 20 22 8"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 2.5v11M2.5 8h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="9" r="8" fill="#1f5d3a" />
      <path d="M7.2 5.8v6.4L12.4 9 7.2 5.8z" fill="#fff" />
    </svg>
  );
}
