import { CharacterId } from '@/engine/types';

export default function CharacterIllustration({
  characterId,
  className = 'w-28 h-32',
}: {
  characterId: CharacterId;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 210"
      className={className}
      role="img"
      aria-label={`Folk illustration of ${characterId}`}
    >
      {/* Outer Ornamental Frame */}
      <rect
        x="4"
        y="4"
        width="172"
        height="202"
        rx="16"
        fill="#4A0E17"
        stroke="#1A0B0C"
        strokeWidth="4"
      />
      <rect
        x="11"
        y="11"
        width="158"
        height="188"
        rx="12"
        fill="none"
        stroke="#F2B705"
        strokeWidth="2.5"
        strokeDasharray="6 4"
      />

      {/* Scalloped Mughal Arch Backdrop */}
      <path
        d="M24 188 V86 Q24 44 56 36 Q90 18 124 36 Q156 44 156 86 V188 Z"
        fill={
          characterId === 'meera'
            ? '#0E6BA8'
            : characterId === 'aarav'
            ? '#0E7C5B'
            : characterId === 'kavya'
            ? '#D96B27'
            : '#D9381E'
        }
        stroke="#1A0B0C"
        strokeWidth="3.5"
      />

      {/* Sunburst / Halo Rays */}
      <circle cx="90" cy="86" r="46" fill="#F2B705" stroke="#1A0B0C" strokeWidth="3" />
      <circle
        cx="90"
        cy="86"
        r="39"
        fill="none"
        stroke="#D9381E"
        strokeWidth="2"
        strokeDasharray="4 4"
      />

      {/* Character-Specific Folk Portrait */}
      {characterId === 'meera' && (
        <g stroke="#1A0B0C" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          {/* Sari / Drape */}
          <path d="M40 188 Q50 138 90 138 Q130 138 140 188 Z" fill="#D9381E" />
          <path d="M48 188 Q75 152 128 145 L138 188 Z" fill="#F2B705" />
          {/* Neck & Face */}
          <rect x="81" y="116" width="18" height="24" fill="#D89A6C" />
          <ellipse cx="90" cy="92" rx="28" ry="32" fill="#E3A97D" />
          {/* Hair & Bun */}
          <path d="M62 86 Q62 54 90 54 Q118 54 118 86 Q104 72 90 74 Q76 72 62 86 Z" fill="#1A0B0C" />
          <circle cx="90" cy="50" r="10" fill="#1A0B0C" />
          <circle cx="90" cy="48" r="5" fill="#FBF2DF" />
          {/* Bindi & Expressive Almond Eyes */}
          <circle cx="90" cy="79" r="3" fill="#D9381E" strokeWidth="1.5" />
          <path d="M72 88 Q78 83 84 88 Q78 93 72 88 Z" fill="#FFF" strokeWidth="2" />
          <circle cx="78" cy="88" r="2.2" fill="#1A0B0C" />
          <path d="M96 88 Q102 83 108 88 Q102 93 96 88 Z" fill="#FFF" strokeWidth="2" />
          <circle cx="102" cy="88" r="2.2" fill="#1A0B0C" />
          {/* Smile & Jhumkas */}
          <path d="M82 104 Q90 111 98 104" fill="none" strokeWidth="2.5" />
          <circle cx="60" cy="100" r="5" fill="#F2B705" />
          <circle cx="120" cy="100" r="5" fill="#F2B705" />
          {/* Shuttle Motif */}
          <path d="M72 164 Q90 156 108 164 Q90 172 72 164 Z" fill="#0E6BA8" />
        </g>
      )}

      {characterId === 'aarav' && (
        <g stroke="#1A0B0C" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          {/* Bandhgala Jacket */}
          <path d="M38 188 Q48 136 90 136 Q132 136 142 188 Z" fill="#0E6BA8" />
          <line x1="90" y1="138" x2="90" y2="188" />
          <circle cx="96" cy="152" r="2.5" fill="#F2B705" />
          <circle cx="96" cy="168" r="2.5" fill="#F2B705" />
          {/* Neck & Face */}
          <rect x="81" y="116" width="18" height="24" fill="#C98A5B" />
          <ellipse cx="90" cy="92" rx="28" ry="31" fill="#D89A6C" />
          {/* Hair & Railway Cap */}
          <path d="M60 76 Q90 50 120 76 Z" fill="#D9381E" />
          <rect x="58" y="72" width="64" height="9" rx="3" fill="#F2B705" />
          {/* Expressive Eyebrows & Eyes */}
          <path d="M70 82 Q78 78 84 82" fill="none" strokeWidth="3" />
          <path d="M96 82 Q102 78 110 82" fill="none" strokeWidth="3" />
          <circle cx="78" cy="90" r="3.5" fill="#FFF" strokeWidth="2" />
          <circle cx="78" cy="90" r="1.8" fill="#1A0B0C" />
          <circle cx="102" cy="90" r="3.5" fill="#FFF" strokeWidth="2" />
          <circle cx="102" cy="90" r="1.8" fill="#1A0B0C" />
          {/* Confident Grin */}
          <path d="M80 105 Q90 113 102 104" fill="none" strokeWidth="2.5" />
        </g>
      )}

      {characterId === 'kavya' && (
        <g stroke="#1A0B0C" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          {/* Kasavu-inspired Emerald & Gold */}
          <path d="M40 188 Q50 138 90 138 Q130 138 140 188 Z" fill="#FBF2DF" />
          <path d="M55 188 L125 142 L136 188 Z" fill="#0E7C5B" />
          <path d="M55 188 L125 142" stroke="#F2B705" strokeWidth="5" />
          {/* Face */}
          <rect x="81" y="116" width="18" height="24" fill="#B87A50" />
          <ellipse cx="90" cy="92" rx="27" ry="31" fill="#C98A5B" />
          {/* Hair & Spectacles */}
          <path d="M62 84 Q64 52 90 52 Q116 52 118 84 Q102 68 90 70 Q78 68 62 84 Z" fill="#1A0B0C" />
          <circle cx="77" cy="90" r="9" fill="#FFF" fillOpacity="0.35" strokeWidth="2.5" />
          <circle cx="103" cy="90" r="9" fill="#FFF" fillOpacity="0.35" strokeWidth="2.5" />
          <line x1="86" y1="90" x2="94" y2="90" strokeWidth="2.5" />
          <circle cx="77" cy="90" r="2.2" fill="#1A0B0C" />
          <circle cx="103" cy="90" r="2.2" fill="#1A0B0C" />
          <circle cx="90" cy="78" r="2.5" fill="#D9381E" strokeWidth="1.5" />
          <path d="M82 105 Q90 110 98 105" fill="none" strokeWidth="2.5" />
        </g>
      )}

      {characterId === 'kabir' && (
        <g stroke="#1A0B0C" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          {/* Angrakha Tunic */}
          <path d="M38 188 Q48 136 90 136 Q132 136 142 188 Z" fill="#D96B27" />
          <path d="M72 138 L98 188" stroke="#F2B705" strokeWidth="4" />
          {/* Face */}
          <rect x="81" y="116" width="18" height="24" fill="#C98A5B" />
          <ellipse cx="90" cy="94" rx="28" ry="30" fill="#D89A6C" />
          {/* Bandhani Safa / Turban */}
          <path d="M56 78 Q58 42 90 42 Q122 42 124 78 Q106 66 90 72 Q74 66 56 78 Z" fill="#F2B705" />
          <path d="M60 66 Q90 54 120 66" fill="none" stroke="#D9381E" strokeWidth="4" />
          <circle cx="90" cy="52" r="5" fill="#D9381E" />
          {/* Expressive Eyes & Curled Moustache */}
          <circle cx="77" cy="90" r="3.5" fill="#FFF" strokeWidth="2" />
          <circle cx="77" cy="90" r="1.8" fill="#1A0B0C" />
          <circle cx="103" cy="90" r="3.5" fill="#FFF" strokeWidth="2" />
          <circle cx="103" cy="90" r="1.8" fill="#1A0B0C" />
          <path d="M72 104 Q82 98 90 103 Q98 98 108 104 Q98 108 90 105 Q82 108 72 104 Z" fill="#1A0B0C" />
          <path d="M82 111 Q90 116 98 111" fill="none" strokeWidth="2" />
        </g>
      )}

      {/* Corner Lotus Flourishes */}
      <circle cx="22" cy="22" r="5" fill="#F2B705" stroke="#1A0B0C" strokeWidth="2" />
      <circle cx="158" cy="22" r="5" fill="#F2B705" stroke="#1A0B0C" strokeWidth="2" />
      <circle cx="22" cy="188" r="5" fill="#F2B705" stroke="#1A0B0C" strokeWidth="2" />
      <circle cx="158" cy="188" r="5" fill="#F2B705" stroke="#1A0B0C" strokeWidth="2" />
    </svg>
  );
}
