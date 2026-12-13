/** A pressed stem drawn in one color. Decorative. */
export function Sprig() {
  return (
    <svg className="sprig" width="52" height="72" viewBox="0 0 52 72" aria-hidden="true">
      <g fill="currentColor">
        <ellipse cx="18" cy="50" rx="11" ry="3.6" transform="rotate(-36 18 50)" />
        <ellipse cx="34" cy="41" rx="10" ry="3.3" transform="rotate(30 34 41)" />
        <ellipse cx="16.5" cy="32" rx="9" ry="3.1" transform="rotate(-42 16.5 32)" />
        <ellipse cx="33" cy="23" rx="8" ry="2.8" transform="rotate(26 33 23)" />
        <ellipse cx="26" cy="13" rx="6" ry="2.6" transform="rotate(-8 26 13)" />
      </g>
      <path
        d="M26 68c.3-14-.2-26-1.6-44"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  );
}
