// Small goggle-wearing bird holding a sign (used on verification + selfie tips)
export default function Mascot({ size = 56, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      {/* sign */}
      <line x1="19" y1="23" x2="28" y2="42" stroke="#2B3B40" strokeWidth="2" strokeLinecap="round" />
      <circle cx="17" cy="14" r="11" fill="#1F4A57" />
      <circle cx="17" cy="14" r="7" fill="none" stroke="#7FB8C4" strokeWidth="1.2" />

      {/* feet */}
      <path
        d="M32 57 l-3 5 M32 57 l3 5 M42 57 l-3 5 M42 57 l3 5"
        stroke="#E8912D"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* body + wings */}
      <ellipse cx="37" cy="40" rx="15" ry="18" fill="#F2C230" />
      <path d="M24 44 q-6 6 -2 14 q8 -2 12 -8z" fill="#6DB33F" />
      <path d="M50 44 q6 6 2 14 q-8 -2 -12 -8z" fill="#6DB33F" />

      {/* helmet + goggles */}
      <path d="M23 31 q0 -16 14 -16 q14 0 14 16z" fill="#4B5358" />
      <rect x="22" y="23" width="30" height="9" rx="4.5" fill="#1B1D1F" />
      <circle cx="31" cy="27.5" r="4" fill="#BFEFF0" />
      <circle cx="43" cy="27.5" r="4" fill="#BFEFF0" />

      {/* eyes + beak */}
      <circle cx="31" cy="38" r="3.6" fill="#fff" stroke="#222" strokeWidth="0.8" />
      <circle cx="43" cy="38" r="3.6" fill="#fff" stroke="#222" strokeWidth="0.8" />
      <circle cx="31.5" cy="38.5" r="1.7" fill="#111" />
      <circle cx="42.5" cy="38.5" r="1.7" fill="#111" />
      <path d="M34 44 l3 3.5 l3 -3.5z" fill="#E8912D" />
    </svg>
  );
}