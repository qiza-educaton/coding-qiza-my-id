import type { SpriteCharacterKind } from '../types/gameStudio';

export function GameSpriteIcon({
  kind,
  dir = 0,
  className = 'w-10 h-10',
}: {
  kind: SpriteCharacterKind;
  dir?: 0 | 90 | 180 | 270;
  className?: string;
}) {
  const shouldRotate = kind === 'robot' || kind === 'rocket' || kind === 'laser';
  const rotationDeg = shouldRotate ? (kind === 'rocket' ? dir : dir) : 0;

  return (
    <div
      className={`${className} flex items-center justify-center transition-transform duration-75`}
      style={rotationDeg ? { transform: `rotate(${rotationDeg}deg)` } : undefined}
    >
      {kind === 'robot' && (
        <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-sm" aria-label="Robot">
          <rect x="8" y="10" width="30" height="28" rx="9" fill="#1E73BE" stroke="#0F172A" strokeWidth="2" />
          <rect x="13" y="15" width="21" height="14" rx="5" fill="#F8FAFC" />
          <circle cx="20" cy="22" r="2.2" fill="#0F172A" />
          <circle cx="28" cy="22" r="2.2" fill="#0F172A" />
          <polygon points="39,20 46,24 39,28" fill="#F28C38" stroke="#0F172A" strokeWidth="1.5" />
        </svg>
      )}

      {kind === 'rocket' && (
        <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-sm" aria-label="Roket">
          <path d="M12 16 L6 10 L18 12 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="1.5" />
          <path d="M12 32 L6 38 L18 36 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="1.5" />
          <path d="M14 14 Q32 10 42 24 Q32 38 14 34 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
          <circle cx="25" cy="24" r="5" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.5" />
          <polygon points="6,20 13,24 6,28" fill="#F59E0B" />
        </svg>
      )}

      {kind === 'cat' && (
        <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-sm" aria-label="Kucing">
          <polygon points="11,18 15,6 22,14" fill="#FB923C" stroke="#0F172A" strokeWidth="2" />
          <polygon points="37,18 33,6 26,14" fill="#FB923C" stroke="#0F172A" strokeWidth="2" />
          <circle cx="24" cy="26" r="14" fill="#FDBA74" stroke="#0F172A" strokeWidth="2" />
          <circle cx="19" cy="24" r="2.2" fill="#0F172A" />
          <circle cx="29" cy="24" r="2.2" fill="#0F172A" />
          <polygon points="22,28 26,28 24,31" fill="#EC4899" />
          <path d="M20 33 Q24 36 28 33" stroke="#0F172A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      )}

      {kind === 'coin' && (
        <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-sm" aria-label="Koin">
          <circle cx="24" cy="24" r="16" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
          <circle cx="24" cy="24" r="11" fill="none" stroke="#FEF08A" strokeWidth="2" />
          <text x="24" y="29" textAnchor="middle" fontSize="15" fontWeight="bold" fill="#92400E">
            $
          </text>
        </svg>
      )}

      {kind === 'star' && (
        <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-sm" aria-label="Bintang">
          <polygon
            points="24,5 29,17 42,18 32,27 35,40 24,33 13,40 16,27 6,18 19,17"
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="2"
          />
        </svg>
      )}

      {kind === 'meteor' && (
        <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-sm" aria-label="Meteor">
          <path
            d="M12 10 L28 8 L40 18 L38 34 L22 40 L10 30 Z"
            fill="#64748B"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <circle cx="20" cy="20" r="3.5" fill="#475569" />
          <circle cx="30" cy="27" r="4" fill="#475569" />
          <circle cx="24" cy="31" r="2.2" fill="#334155" />
        </svg>
      )}

      {kind === 'alien' && (
        <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-sm" aria-label="Alien">
          <line x1="24" y1="6" x2="24" y2="14" stroke="#0F172A" strokeWidth="2" />
          <circle cx="24" cy="6" r="3" fill="#EC4899" />
          <ellipse cx="24" cy="27" rx="15" ry="13" fill="#4ADE80" stroke="#0F172A" strokeWidth="2" />
          <circle cx="18" cy="24" r="3.2" fill="#0F172A" />
          <circle cx="30" cy="24" r="3.2" fill="#0F172A" />
          <circle cx="19" cy="23" r="1" fill="#FFFFFF" />
          <circle cx="31" cy="23" r="1" fill="#FFFFFF" />
          <path d="M19 33 Q24 30 29 33" stroke="#0F172A" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      )}

      {kind === 'laser' && (
        <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-sm" aria-label="Laser">
          <rect x="10" y="20" width="28" height="8" rx="4" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
          <rect x="14" y="22.5" width="20" height="3" rx="1.5" fill="#E0F2FE" />
        </svg>
      )}

      {kind === 'trophy' && (
        <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-sm" aria-label="Piala">
          <path d="M14 10 H34 V21 C34 27 29 31 24 31 C19 31 14 27 14 21 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <path d="M14 13 H9 C9 20 11 22 14 22" fill="none" stroke="#B45309" strokeWidth="2" />
          <path d="M34 13 H39 C39 20 37 22 34 22" fill="none" stroke="#B45309" strokeWidth="2" />
          <rect x="21" y="31" width="6" height="6" fill="#CA8A04" />
          <rect x="16" y="37" width="16" height="4" rx="1.5" fill="#92400E" />
        </svg>
      )}
    </div>
  );
}
