import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const dimensionMap = {
    sm: 'w-7 h-7',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {/* Vector Shield Emblem */}
      <div className={`relative ${dimensionMap[size]} shrink-0 flex items-center justify-center`}>
        <svg
          viewBox="0 0 512 512"
          className="w-full h-full drop-shadow-[0_4px_12px_rgba(16,185,129,0.25)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="logo-primary" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
            <linearGradient id="logo-shield" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#0891b2" stopOpacity="0.75" />
            </linearGradient>
          </defs>

          {/* Rounded Superellipse Background */}
          <rect width="512" height="512" rx="128" fill="#090d16" />
          <rect
            x="12"
            y="12"
            width="488"
            height="488"
            rx="116"
            stroke="url(#logo-primary)"
            strokeWidth="8"
            strokeOpacity="0.4"
            fill="none"
          />

          {/* Glowing Shield Shape */}
          <path
            d="M256 96 L376 144 V264 C376 342 325 408 256 432 C187 408 136 342 136 264 V144 L256 96 Z"
            fill="url(#logo-shield)"
            stroke="url(#logo-primary)"
            strokeWidth="14"
            strokeLinejoin="round"
          />

          {/* Inner Fiscal Document Symbol */}
          <path
            d="M200 180 H280 L312 212 V320 C312 326.627 306.627 332 300 332 H200 C193.373 332 188 326.627 188 320 V192 C188 185.373 193.373 180 200 180 Z"
            fill="#04121a"
            stroke="#22d3ee"
            strokeWidth="10"
            strokeLinejoin="round"
          />
          <path
            d="M280 180 V212 H312"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="10"
            strokeLinejoin="round"
          />

          {/* XML < / > Code Brackets Accent */}
          <path
            d="M224 246 L208 262 L224 278"
            stroke="#34d399"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M276 246 L292 262 L276 278"
            stroke="#34d399"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="258"
            y1="240"
            x2="242"
            y2="284"
            stroke="#22d3ee"
            strokeWidth="11"
            strokeLinecap="round"
          />

          {/* Certified Node */}
          <circle cx="352" cy="336" r="34" fill="#064e3b" stroke="#10b981" strokeWidth="8" />
          <path
            d="M340 336 L349 345 L366 327"
            fill="none"
            stroke="#34d399"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Typography */}
      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-black tracking-tight text-white text-lg leading-none">
              XML<span className="text-emerald-400">HUB</span>
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              SEFAZ
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-medium leading-tight mt-0.5">
            Guarda & Recuperação Fiscal
          </span>
        </div>
      )}
    </div>
  );
};
