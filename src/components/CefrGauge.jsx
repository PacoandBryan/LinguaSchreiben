import React, { useEffect, useState, useRef } from 'react';

export default function CefrGauge({ score = 0, cefrLevel = 'C1' }) {
  // Defensive normalization of inputs
  const safeScore = Math.max(0, Math.min(100, typeof score === 'number' ? score : 0));
  const safeLevel = (typeof cefrLevel === 'string' && cefrLevel) ? cefrLevel : 'C1';

  // Animate the needle safely using a state and a timer ref to avoid memory leaks on unmount
  const [animatedScore, setAnimatedScore] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    // Clear any pending timeout before starting a new one
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setAnimatedScore(safeScore);
    }, 50);

    // Properly clean up on unmount
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [safeScore]);

  // Calculate needle rotation based on animated score: 0 to 100 maps to -90 to +90 degrees
  const angle = (animatedScore / 100) * 180 - 90;

  // Get color for active tier
  const getTierColor = (lvl) => {
    switch (lvl?.toUpperCase()) {
      case 'A1': return '#64748b'; // Slate
      case 'A2': return '#3b82f6'; // Blue
      case 'B1': return '#06b6d4'; // Cyan
      case 'B2': return '#10b981'; // Emerald
      case 'C1': return '#f59e0b'; // Amber/Gold
      case 'C2': return '#8b5cf6'; // Royal Purple
      default: return '#f59e0b';
    }
  };

  const activeColor = getTierColor(safeLevel);

  return (
    <div className="flex flex-col items-center justify-center p-6 relative">
      <svg className="w-56 h-36" viewBox="0 0 220 140">
        <defs>
          {/* Shadow filters for glow effect */}
          <filter id="glow-needle-new" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Ambient radial glows behind specific tiers */}
          <radialGradient id="active-tier-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={activeColor} stopOpacity="0.4" />
            <stop offset="100%" stopColor={activeColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer scale / background semi-circle split into CEFR segments */}
        {/* Radius 80, Center (110, 110) */}

        {/* A1 segment - slate */}
        <path
          d="M 30,110 A 80,80 0 0,1 42,75"
          fill="none"
          stroke="#64748b"
          strokeWidth="10"
          strokeLinecap="round"
          className={`transition-all duration-500 ${safeLevel === 'A1' ? 'stroke-[13px] opacity-100' : 'opacity-30'}`}
        />
        {/* A2 segment - blue */}
        <path
          d="M 42,75 A 80,80 0 0,1 68,48"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="10"
          className={`transition-all duration-500 ${safeLevel === 'A2' ? 'stroke-[13px] opacity-100' : 'opacity-30'}`}
        />
        {/* B1 segment - cyan */}
        <path
          d="M 68,48 A 80,80 0 0,1 110,30"
          fill="none"
          stroke="#06b6d4"
          strokeWidth="10"
          className={`transition-all duration-500 ${safeLevel === 'B1' ? 'stroke-[13px] opacity-100' : 'opacity-30'}`}
        />
        {/* B2 segment - emerald */}
        <path
          d="M 110,30 A 80,80 0 0,1 152,48"
          fill="none"
          stroke="#10b981"
          strokeWidth="10"
          className={`transition-all duration-500 ${safeLevel === 'B2' ? 'stroke-[13px] opacity-100' : 'opacity-30'}`}
        />
        {/* C1 segment - amber/gold */}
        <path
          d="M 152,48 A 80,80 0 0,1 178,75"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="10"
          className={`transition-all duration-500 ${safeLevel === 'C1' ? 'stroke-[13px] opacity-100 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]' : 'opacity-30'}`}
        />
        {/* C2 segment - royal purple */}
        <path
          d="M 178,75 A 80,80 0 0,1 190,110"
          fill="none"
          stroke="#8b5cf6"
          strokeWidth="10"
          strokeLinecap="round"
          className={`transition-all duration-500 ${safeLevel === 'C2' ? 'stroke-[13px] opacity-100 drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]' : 'opacity-30'}`}
        />

        {/* Tick labels */}
        <text x="25" y="128" fill="#64748b" className="text-[9px] font-black tracking-tighter" textAnchor="middle">A1</text>
        <text x="32" y="65" fill="#3b82f6" className="text-[9px] font-black tracking-tighter" textAnchor="middle">A2</text>
        <text x="64" y="38" fill="#06b6d4" className="text-[9px] font-black tracking-tighter" textAnchor="middle">B1</text>
        <text x="156" y="38" fill="#10b981" className="text-[9px] font-black tracking-tighter" textAnchor="middle">B2</text>
        <text x="188" y="65" fill="#f59e0b" className="text-[9px] font-black tracking-tighter" textAnchor="middle">C1</text>
        <text x="195" y="128" fill="#8b5cf6" className="text-[9px] font-black tracking-tighter" textAnchor="middle">C2</text>

        {/* Central dial hub */}
        <circle cx="110" cy="110" r="16" fill="#05070C" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="2.5" />
        <circle cx="110" cy="110" r="7" fill={activeColor} className="transition-colors duration-500" />

        {/* Animated dynamic needle */}
        <g
          className="transition-transform duration-700 ease-out"
          style={{
            transform: `rotate(${angle}deg)`,
            transformOrigin: '110px 110px'
          }}
        >
          {/* Main needle body */}
          <line
            x1="110"
            y1="110"
            x2="110"
            y2="32"
            stroke={activeColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#glow-needle-new)"
            className="transition-colors duration-500"
          />
          {/* Accent light overlay */}
          <line
            x1="110"
            y1="110"
            x2="110"
            y2="38"
            stroke="#ffffff"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* Central Floating CEFR Rating Badge and Score Overlay */}
      <div className="absolute bottom-6 flex flex-col items-center justify-center text-center">
        <div className="relative group">
          {/* Glowing background */}
          <div
            className="absolute -inset-2.5 rounded-full opacity-45 blur-md group-hover:opacity-75 transition-opacity duration-500"
            style={{ backgroundColor: activeColor }}
          />

          <span
            className="relative text-4xl font-black tracking-tight leading-none filter drop-shadow-md select-none transition-colors duration-500"
            style={{
              fontFamily: 'system-ui',
              color: activeColor,
              textShadow: `0 0 10px ${activeColor}55`
            }}
          >
            {safeLevel}
          </span>
        </div>

        <span className="text-[10px] tracking-[0.2em] font-bold uppercase text-slate-400 mt-2.5">
          Ergebnis: <span className="font-extrabold text-slate-200">{safeScore}%</span>
        </span>
      </div>
    </div>
  );
}
