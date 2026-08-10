import React from 'react';

export default function Velocimetro({ score = 85, cefrLevel = "C1" }) {
  // Map CEFR levels to angle/needle rotation
  // Semi-circle arc runs from -90 degrees (A1) to +90 degrees (C2)
  const getRotationAngle = (lvl) => {
    switch (lvl?.toUpperCase()) {
      case 'A1': return -75;
      case 'A2': return -45;
      case 'B1': return -15;
      case 'B2': return 15;
      case 'C1': return 45;
      case 'C2': return 75;
      default: return 0;
    }
  };

  const angle = getRotationAngle(cefrLevel);

  return (
    <div className="flex flex-col items-center justify-center p-4 relative">
      <svg className="w-56 h-36" viewBox="0 0 220 140">
        <defs>
          {/* Shadow filters for glow effect */}
          <filter id="glow-needle" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-badge" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#f59e0b" floodOpacity="0.5" />
          </filter>
        </defs>

        {/* Outer scale / background semi-circle split into CEFR segments */}
        {/* Arc path helper: radius 80, stroke-width 12 */}
        {/* A1 segment - slate */}
        <path d="M 30,110 A 80,80 0 0,1 42,75" fill="none" stroke="#64748b" strokeWidth="12" strokeLinecap="round" className="opacity-40" />
        {/* A2 segment - blue */}
        <path d="M 42,75 A 80,80 0 0,1 68,48" fill="none" stroke="#3b82f6" strokeWidth="12" className="opacity-40" />
        {/* B1 segment - cyan */}
        <path d="M 68,48 A 80,80 0 0,1 110,30" fill="none" stroke="#06b6d4" strokeWidth="12" className="opacity-40" />
        {/* B2 segment - emerald */}
        <path d="M 110,30 A 80,80 0 0,1 152,48" fill="none" stroke="#10b981" strokeWidth="12" className="opacity-40" />
        {/* C1 segment - amber/gold (Active) */}
        <path
          d="M 152,48 A 80,80 0 0,1 178,75"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="12"
          className={cefrLevel === 'C1' ? 'opacity-100 stroke-[14px] drop-shadow-[0_0_6px_rgba(245,158,11,0.6)]' : 'opacity-40'}
        />
        {/* C2 segment - purple */}
        <path d="M 178,75 A 80,80 0 0,1 190,110" fill="none" stroke="#8b5cf6" strokeWidth="12" strokeLinecap="round" className="opacity-40" />

        {/* Active CEFR level indicators as small ticks */}
        <text x="25" y="128" fill="#64748b" className="text-[9px] font-bold" textAnchor="middle">A1</text>
        <text x="32" y="65" fill="#3b82f6" className="text-[9px] font-bold" textAnchor="middle">A2</text>
        <text x="64" y="38" fill="#06b6d4" className="text-[9px] font-bold" textAnchor="middle">B1</text>
        <text x="156" y="38" fill="#10b981" className="text-[9px] font-bold" textAnchor="middle">B2</text>
        <text x="188" y="65" fill="#f59e0b" className="text-[9px] font-bold" textAnchor="middle">C1</text>
        <text x="195" y="128" fill="#8b5cf6" className="text-[9px] font-bold" textAnchor="middle">C2</text>

        {/* Central hub */}
        <circle cx="110" cy="110" r="14" fill="#111827" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="2" />
        <circle cx="110" cy="110" r="6" fill="#f59e0b" />

        {/* Sleek Glowing Needle */}
        <g transform={`rotate(${angle}, 110, 110)`}>
          <line
            x1="110"
            y1="110"
            x2="110"
            y2="36"
            stroke="#f59e0b"
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#glow-needle)"
          />
          {/* Subtle needle detail */}
          <line
            x1="110"
            y1="110"
            x2="110"
            y2="40"
            stroke="#ffffff"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* Central Floating Tier Badge & Score */}
      <div className="absolute bottom-6 flex flex-col items-center justify-center text-center">
        <span
          className="text-4xl font-black text-amber-400 tracking-tight leading-none filter drop-shadow-[0_0_12px_rgba(245,158,11,0.6)]"
          style={{ fontFamily: 'system-ui' }}
        >
          {cefrLevel}
        </span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1.5">
          Score: <span className="text-amber-300 font-extrabold">{score}%</span>
        </span>
      </div>
    </div>
  );
}
