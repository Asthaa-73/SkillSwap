import React from 'react';

interface ObjectProps {
  className?: string;
}

/** Lightweight CSS/SVG 3D stacked books object */
export const Books3D: React.FC<ObjectProps> = ({ className = '' }) => (
  <div className={`obj-3d obj-float-slow ${className}`} aria-hidden="true">
    <svg width="78" height="72" viewBox="0 0 78 72" fill="none">
      {/* Ground shadow */}
      <ellipse cx="39" cy="64" rx="30" ry="5" fill="rgba(49,46,129,0.14)" />
      {/* Bottom book (Teal) */}
      <path d="M10 46L54 38L68 46L24 54L10 46Z" fill="#0f766e" />
      <path d="M10 46L24 54V61L10 53V46Z" fill="#115e59" />
      <path d="M24 54L68 46V53L24 61V54Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
      <path d="M12 45L54 37L67 44.5L25 52.5L12 45Z" fill="#14b8a6" />
      {/* Middle book (Indigo) */}
      <path d="M14 33L55 26L67 33L26 40L14 33Z" fill="#4338ca" />
      <path d="M14 33L26 40V47L14 40V33Z" fill="#312e81" />
      <path d="M26 40L67 33V40L26 47V40Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
      <path d="M15 32L55 25L66 31.5L26 38.5L15 32Z" fill="#6366f1" />
      {/* Top book (Coral/Pink) */}
      <path d="M18 20L53 14L64 20L29 26L18 20Z" fill="#db2777" />
      <path d="M18 20L29 26V32L18 26V20Z" fill="#9d174d" />
      <path d="M29 26L64 20V26L29 32V26Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
      <path d="M19 19L53 13L63 18.8L29 24.8L19 19Z" fill="#f472b6" />
      {/* Bookmark */}
      <path d="M46 23L51 22V32L48.5 29.5L46 32V23Z" fill="#f59e0b" />
    </svg>
  </div>
);

/** Lightweight CSS/SVG 3D laptop object */
export const Laptop3D: React.FC<ObjectProps> = ({ className = '' }) => (
  <div className={`obj-3d obj-float-med ${className}`} aria-hidden="true">
    <svg width="82" height="72" viewBox="0 0 82 72" fill="none">
      <ellipse cx="41" cy="63" rx="31" ry="5.5" fill="rgba(49,46,129,0.14)" />
      {/* Screen backing */}
      <path d="M18 14C18 11.8 19.8 10 22 10H60C62.2 10 64 11.8 64 14V40H18V14Z" fill="#312e81" />
      {/* Screen face */}
      <rect x="21" y="13" width="40" height="24" rx="2.5" fill="url(#laptopScreenGrad)" />
      {/* Screen UI lines */}
      <rect x="25" y="17" width="16" height="3" rx="1.5" fill="#ffffff" fillOpacity="0.9" />
      <rect x="25" y="22.5" width="28" height="2.5" rx="1.25" fill="#c7d2fe" fillOpacity="0.85" />
      <rect x="25" y="27.5" width="21" height="2.5" rx="1.25" fill="#a5f3fc" fillOpacity="0.85" />
      <circle cx="53" cy="30" r="4" fill="#34d399" />
      {/* Base deck (3D extruded) */}
      <path d="M18 40H64L74 53H8L18 40Z" fill="#e2e8f0" />
      <path d="M8 53H74V57C74 58.1 73.1 59 72 59H10C8.9 59 8 58.1 8 57V53Z" fill="#94a3b8" />
      <path d="M21 43H61L66 49.5H16L21 43Z" fill="#cbd5e1" />
      <rect x="34" y="50.5" width="14" height="2" rx="1" fill="#94a3b8" />
      <defs>
        <linearGradient id="laptopScreenGrad" x1="21" y1="13" x2="61" y2="37" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4f46e5" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
    </svg>
  </div>
);

/** Lightweight CSS/SVG 3D time-credit coin */
export const Coin3D: React.FC<ObjectProps> = ({ className = '' }) => (
  <div className={`obj-3d obj-float-fast ${className}`} aria-hidden="true">
    <svg width="64" height="66" viewBox="0 0 64 66" fill="none">
      <ellipse cx="32" cy="59" rx="20" ry="4.5" fill="rgba(180,83,9,0.18)" />
      {/* Extruded coin rim */}
      <ellipse cx="32" cy="35" rx="22" ry="20" fill="#b45309" />
      <rect x="10" y="29" width="44" height="6" fill="#b45309" />
      {/* Coin face */}
      <ellipse cx="32" cy="29" rx="22" ry="20" fill="url(#coinGrad)" />
      <ellipse cx="32" cy="29" rx="17" ry="15" stroke="#fef3c7" strokeWidth="2" strokeOpacity="0.8" />
      {/* Star emblem */}
      <path
        d="M32 18.5L34.9 24.4L41.4 25.3L36.7 29.9L37.8 36.4L32 33.3L26.2 36.4L27.3 29.9L22.6 25.3L29.1 24.4L32 18.5Z"
        fill="#fffbeb"
      />
      <defs>
        <linearGradient id="coinGrad" x1="14" y1="12" x2="50" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fde047" />
          <stop offset="0.55" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#d97706" />
        </linearGradient>
      </defs>
    </svg>
  </div>
);

/** Lightweight CSS/SVG 3D study clock */
export const Clock3D: React.FC<ObjectProps> = ({ className = '' }) => (
  <div className={`obj-3d obj-float-slow ${className}`} aria-hidden="true">
    <svg width="66" height="68" viewBox="0 0 66 68" fill="none">
      <ellipse cx="33" cy="61" rx="20" ry="4.5" fill="rgba(15,23,42,0.14)" />
      {/* Outer 3D shell */}
      <circle cx="33" cy="34" r="22" fill="#312e81" />
      <circle cx="33" cy="30" r="22" fill="url(#clockBezel)" />
      <circle cx="33" cy="30" r="17" fill="#ffffff" />
      {/* Hour ticks */}
      <circle cx="33" cy="16" r="1.5" fill="#6366f1" />
      <circle cx="47" cy="30" r="1.5" fill="#6366f1" />
      <circle cx="33" cy="44" r="1.5" fill="#6366f1" />
      <circle cx="19" cy="30" r="1.5" fill="#6366f1" />
      {/* Hands */}
      <path d="M33 30V20" stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M33 30L41 34" stroke="#ec4899" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="33" cy="30" r="2.6" fill="#4f46e5" />
      <defs>
        <linearGradient id="clockBezel" x1="14" y1="12" x2="52" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#818cf8" />
          <stop offset="1" stopColor="#4338ca" />
        </linearGradient>
      </defs>
    </svg>
  </div>
);
