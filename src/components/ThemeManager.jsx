import React from 'react';
import { Lock, Unlock, Palette, Check } from 'lucide-react';

export const THEMES = [
  {
    id: 'schiefergrau',
    name: 'Schiefergrau',
    description: 'Klassisches Schiefer-Dunkel (Default)',
    levelRequired: 'A1',
    bgClass: 'bg-[#090D16]',
    glowClass: 'ambient-glow-slate',
    colors: {
      accent: 'amber-400',
      text: 'text-slate-200',
      border: 'border-white/5',
      primary: 'slate'
    }
  },
  {
    id: 'saphirnacht',
    name: 'Saphirnacht',
    description: 'Tiefes Saphir-Blau mit kühlen Akzenten',
    levelRequired: 'B1',
    bgClass: 'bg-[#040b1e]',
    glowClass: 'ambient-glow-sapphire',
    colors: {
      accent: 'blue-400',
      text: 'text-sky-100',
      border: 'border-sky-500/10',
      primary: 'blue'
    }
  },
  {
    id: 'koenigspurpur',
    name: 'Königspurpur',
    description: 'Königliches Violett mit sanftem Netzleuchten',
    levelRequired: 'C1',
    bgClass: 'bg-[#0f041c]',
    glowClass: 'ambient-glow-violet',
    colors: {
      accent: 'purple-400',
      text: 'text-purple-100',
      border: 'border-purple-500/10',
      primary: 'purple'
    }
  },
  {
    id: 'kaiserlich_gold',
    name: 'Kaiserlich Gold',
    description: 'Pure OLED-Schwärze mit goldenem Schimmer',
    levelRequired: 'C2',
    bgClass: 'bg-[#000000]',
    glowClass: 'ambient-glow-gold',
    colors: {
      accent: 'amber-500',
      text: 'text-amber-100',
      border: 'border-amber-500/10',
      primary: 'gold'
    }
  }
];

// Helper to determine if a theme is unlocked based on CEFR level
export function isThemeUnlocked(themeLevel, activeCefr) {
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const reqIdx = levels.indexOf(themeLevel.toUpperCase());
  const activeIdx = levels.indexOf(activeCefr.toUpperCase());

  if (reqIdx === -1) return true; // fallback
  return activeIdx >= reqIdx;
}

export default function ThemeManager({ activeCefr = 'C1', activeThemeId, onSelectTheme }) {
  return (
    <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 backdrop-blur-md flex flex-col space-y-4">
      <div className="flex items-center space-x-2 border-b border-white/5 pb-3">
        <Palette className="w-4 h-4 text-amber-400" />
        <span className="text-xs font-black uppercase tracking-wider text-slate-200">
          Farbschema &amp; Erscheinungsbild
        </span>
      </div>

      <div className="text-[11px] text-slate-400 leading-normal leading-relaxed">
        Erreiche höhere CEFR-Stufen auf dem Bewertungszeiger, um exklusive Premium-Fokus-Themen freizuschalten.
      </div>

      <div className="space-y-2.5">
        {THEMES.map((t) => {
          const unlocked = isThemeUnlocked(t.levelRequired, activeCefr);
          const active = t.id === activeThemeId;

          return (
            <button
              key={t.id}
              disabled={!unlocked}
              onClick={() => onSelectTheme(t.id)}
              className={`w-full text-left p-3 rounded-xl border transition-all duration-300 flex items-center justify-between relative overflow-hidden ${
                active
                  ? 'bg-white/5 border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                  : unlocked
                    ? 'bg-slate-950/20 border-white/5 hover:border-white/10 hover:bg-slate-950/30'
                    : 'bg-slate-950/40 border-dashed border-white/5 opacity-60 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center space-x-3 z-10">
                {/* Theme Color Dot */}
                <div className={`w-3.5 h-3.5 rounded-full ${
                  t.id === 'schiefergrau' ? 'bg-slate-500' :
                  t.id === 'saphirnacht' ? 'bg-blue-500' :
                  t.id === 'koenigspurpur' ? 'bg-purple-500' : 'bg-amber-500'
                }`} />

                <div>
                  <div className="text-xs font-black text-slate-200 flex items-center space-x-1.5">
                    <span>{t.name}</span>
                    {unlocked ? (
                      <span className="text-[9px] text-emerald-400 font-extrabold px-1.5 py-0.2 bg-emerald-400/10 rounded">
                        Aktivierbar
                      </span>
                    ) : (
                      <span className="text-[9px] text-slate-500 font-extrabold px-1.5 py-0.2 bg-slate-500/10 rounded">
                        Benötigt {t.levelRequired}+
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium mt-0.5">{t.description}</div>
                </div>
              </div>

              <div className="z-10">
                {active ? (
                  <Check className="w-4 h-4 text-amber-400" />
                ) : unlocked ? (
                  <Unlock className="w-3.5 h-3.5 text-slate-500" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-slate-600" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
