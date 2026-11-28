export default function LivingLedgerLogo({
  size = 'md',
}: {
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims =
    size === 'sm'
      ? 'w-44 h-12'
      : size === 'lg'
      ? 'w-full max-w-[440px] h-auto'
      : 'w-64 h-16';

  return (
    <svg
      viewBox="0 0 420 120"
      className={dims}
      role="img"
      aria-label="Jugaad Junction"
    >
      <defs>
        <filter id="hardShadow" x="-10%" y="-10%" width="125%" height="125%">
          <feOffset dx="4" dy="5" in="SourceAlpha" result="off" />
          <feFlood floodColor="#1A0B0C" result="color" />
          <feComposite in="color" in2="off" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Ornamental Mustard Ribbon Backing */}
      <path
        d="M18 26 Q210 8 402 26 L390 96 Q210 114 30 96 Z"
        fill="#F2B705"
        stroke="#1A0B0C"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <circle cx="34" cy="61" r="4" fill="#D9381E" stroke="#1A0B0C" strokeWidth="2" />
      <circle cx="386" cy="61" r="4" fill="#D9381E" stroke="#1A0B0C" strokeWidth="2" />

      {/* Main Expressive Irregular Red & Yellow Lettering */}
      <g filter="url(#hardShadow)">
        <text
          x="210"
          y="58"
          textAnchor="middle"
          fill="#D9381E"
          stroke="#1A0B0C"
          strokeWidth="5"
          paintOrder="stroke"
          fontSize="44"
          fontWeight="900"
          letterSpacing="2"
          fontFamily="var(--font-yatra), Georgia, serif"
          transform="rotate(-1.5 210 50)"
        >
          JUGAAD
        </text>
        <text
          x="210"
          y="99"
          textAnchor="middle"
          fill="#D9381E"
          stroke="#1A0B0C"
          strokeWidth="5"
          paintOrder="stroke"
          fontSize="39"
          fontWeight="900"
          letterSpacing="2"
          fontFamily="var(--font-yatra), Georgia, serif"
          transform="rotate(1.2 210 90)"
        >
          JUNCTION
        </text>
      </g>
    </svg>
  );
}
