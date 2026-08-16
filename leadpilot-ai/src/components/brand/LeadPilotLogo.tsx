import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  variant?: 'light' | 'dark' | 'auto';
  className?: string;
  subtitle?: string;
}

/**
 * LeadPilot Signature Brand Logo
 * Crafted modern geometric precision icon:
 * Interlocking aerodynamic chevron with an upward trajectory navigation needle and target node,
 * evoking human craftsmanship, executive precision, and sales velocity.
 */
export const LeadPilotLogo: React.FC<LogoProps> = ({
  size = 'md',
  showText = true,
  variant = 'auto',
  className = '',
  subtitle
}) => {
  const sizeMap = {
    sm: { box: 'w-7 h-7', icon: 28, text: 'text-sm', sub: 'text-[9px]' },
    md: { box: 'w-9 h-9', icon: 36, text: 'text-base', sub: 'text-[10px]' },
    lg: { box: 'w-11 h-11', icon: 44, text: 'text-xl', sub: 'text-xs' },
    xl: { box: 'w-14 h-14', icon: 56, text: 'text-2xl', sub: 'text-xs' }
  };

  const dim = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Precision Geometric Logo Mark */}
      <div className={`relative ${dim.box} shrink-0 group`}>
        {/* Subtle dynamic glow ring */}
        <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-indigo-400 opacity-70 blur-[3px] group-hover:opacity-100 transition-opacity" />
        
        {/* High contrast emblem base container */}
        <div className="relative w-full h-full rounded-xl bg-[#090d16] border border-indigo-500/30 p-1.5 flex items-center justify-center overflow-hidden shadow-md">
          {/* Custom SVG mark with distinct human design: Winged Compass / Sales Velocity Vector */}
          <svg
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full transform transition-transform group-hover:scale-105 duration-300"
          >
            <defs>
              <linearGradient id="lp-grad-wing" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#818cf8" />
                <stop offset="50%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#4f46e5" />
              </linearGradient>
              <linearGradient id="lp-grad-needle" x1="18" y1="6" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#818cf8" />
              </linearGradient>
            </defs>

            {/* Background geometric speed trails */}
            <path
              d="M7 26L14 19L17 22L10 29H7V26Z"
              fill="#6366f1"
              fillOpacity="0.25"
            />
            
            {/* Primary Aerodynamic Lead Arrow (Wing Profile) */}
            <path
              d="M6 13L28 7L21 29L16 20L6 13Z"
              fill="url(#lp-grad-wing)"
              stroke="#a5b4fc"
              strokeWidth="0.75"
              strokeLinejoin="round"
            />

            {/* Inner Precision Vector Axis / Pilot Compass Core */}
            <path
              d="M28 7L16 20L19.5 13.5L28 7Z"
              fill="url(#lp-grad-needle)"
            />

            {/* High-Intent Target Node Accent */}
            <circle cx="28" cy="7" r="2.2" fill="#38bdf8" />
            <circle cx="28" cy="7" r="1.1" fill="#ffffff" />
            <circle cx="16" cy="20" r="1.2" fill="#e0e7ff" />
          </svg>
        </div>
      </div>

      {/* Brand Wordmark Typography */}
      {showText && (
        <div className="flex flex-col leading-tight text-left">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-black tracking-tight ${dim.text} ${
                variant === 'light'
                  ? 'text-slate-900'
                  : variant === 'dark'
                  ? 'text-white'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              LeadPilot
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
              PRO
            </span>
          </div>
          <span
            className={`font-medium tracking-normal ${dim.sub} ${
              variant === 'light'
                ? 'text-slate-500'
                : variant === 'dark'
                ? 'text-slate-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {subtitle || 'Enterprise B2B Sales Engine'}
          </span>
        </div>
      )}
    </div>
  );
};
