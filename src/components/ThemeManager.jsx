import React, { useState, useEffect } from 'react';
import { Palette, Lock, Unlock, Check, Sparkles, Award } from 'lucide-react';

export const THEMES = [
  {
    id: 'schiefergrau',
    name: 'Schiefergrau',
    description: 'Dezentes, edles Schiefergrau mit Indigo-Unterton. Perfekt für langes, entspanntes Arbeiten.',
    levelRequired: 'A1',
    bgColor: 'bg-[#090D16]',
    previewAccent: 'from-slate-700 to-indigo-900',
    borderColor: 'border-slate-800',
    badgeStyle: 'bg-slate-500/10 text-slate-300 border-slate-500/20'
  },
  {
    id: 'saphirnacht',
    name: 'Saphirnacht',
    description: 'Tiefblaues Saphir-Finish mit kühlen, leuchtend cyanblauen Highlights.',
    levelRequired: 'B1',
    bgColor: 'bg-[#020617]',
    previewAccent: 'from-blue-900 to-cyan-500',
    borderColor: 'border-blue-900/40',
    badgeStyle: 'bg-blue-500/10 text-blue-300 border-blue-500/20'
  },
  {
    id: 'koenigspurpur',
    name: 'Königspurpur',
    description: 'Majestätisches Violett mit pulsierendem Umgebungsleuchten und weichen Kontrasten.',
    levelRequired: 'C1',
    bgColor: 'bg-[#0d0415]',
    previewAccent: 'from-purple-950 to-fuchsia-500',
    borderColor: 'border-purple-900/40',
    badgeStyle: 'bg-purple-500/10 text-purple-300 border-purple-500/20'
  },
  {
    id: 'kaiserlichgold',
    name: 'Kaiserlich Gold',
    description: 'Mattes OLED-Tiefschwarz kontrastiert mit schimmernden Echtgold-Nuancen.',
    levelRequired: 'C2',
    bgColor: 'bg-[#000000]',
    previewAccent: 'from-amber-950 to-yellow-400',
    borderColor: 'border-amber-600/20',
    badgeStyle: 'bg-amber-500/10 text-amber-300 border-amber-500/20'
  }
];

const LEVEL_RANKS = { 'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4, 'C1': 5, 'C2': 6 };

export default function ThemeManager({ documents = [], currentTheme, onThemeChange }) {
  // Compute user's actual highest level based on document logs
  const computeHighestCefr = () => {
    let highestRank = 1; // Default to rank 1 (A1)
    let highestLevel = 'A1';

    documents.forEach(doc => {
      (doc.draftLogs || []).forEach(log => {
        const level = log.cefr_data?.cefr_level;
        if (level && LEVEL_RANKS[level]) {
          const rank = LEVEL_RANKS[level];
          if (rank > highestRank) {
            highestRank = rank;
            highestLevel = level;
          }
        }
      });
    });

    return highestLevel;
  };

  const actualLevel = computeHighestCefr();

  // Simulated Level State
  const [simulatedLevel, setSimulatedLevel] = useState(() => {
    const saved = localStorage.getItem('schreib_simulated_cefr');
    return saved || actualLevel || 'C1';
  });

  useEffect(() => {
    localStorage.setItem('schreib_simulated_cefr', simulatedLevel);
  }, [simulatedLevel]);

  const isThemeUnlocked = (levelRequired) => {
    const userRank = LEVEL_RANKS[simulatedLevel] || 5;
    const themeRank = LEVEL_RANKS[levelRequired] || 1;
    return userRank >= themeRank;
  };

  const handleSelectTheme = (themeId) => {
    const theme = THEMES.find(t => t.id === themeId);
    if (!theme) return;
    if (!isThemeUnlocked(theme.levelRequired)) return;
    onThemeChange(themeId);
  };

  return (
    <div className="glass-panel border border-white/5 rounded-3xl p-6 relative overflow-hidden backdrop-blur-xl bg-slate-950/40 text-slate-100 flex flex-col space-y-6 min-h-[580px]">

      {/* Background glowing gradients */}
      <div className="absolute top-[-40px] left-[-40px] w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-40px] right-[-40px] w-64 h-64 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />

      {/* Header section with balanced styling */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-slate-900/60 border border-slate-800 text-amber-400 rounded-2xl shrink-0">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Visueller Theme-Manager</h2>
            <p className="text-[11px] text-slate-400 font-medium">Dynamische Design-Freischaltung basierend auf CEFR</p>
          </div>
        </div>

        {/* Current Active Theme badge - low-saturation slate style */}
        <div className="text-[10px] font-black text-slate-300 bg-slate-900/60 border border-slate-800 px-3.5 py-1.5 rounded-xl flex items-center space-x-2 self-start sm:self-auto uppercase tracking-wider">
          <Award className="w-4 h-4 text-amber-500" />
          <span>CEFR-LEVEL: {simulatedLevel}</span>
        </div>
      </div>

      {/* Standardized Card Layouts (Grid heights, paddings, state designs) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10 flex-1">
        {THEMES.map((theme) => {
          const unlocked = isThemeUnlocked(theme.levelRequired);
          const active = currentTheme === theme.id;

          return (
            <div
              key={theme.id}
              onClick={() => unlocked && handleSelectTheme(theme.id)}
              className={`group border rounded-2xl p-4.5 flex flex-col justify-between transition-all duration-300 relative overflow-hidden select-none min-h-[175px] ${
                active
                  ? 'bg-amber-500/5 border-amber-500/30 shadow-lg shadow-amber-950/20 scale-[1.01] z-10'
                  : unlocked
                    ? 'bg-slate-900/30 hover:bg-slate-900/50 border-white/5 cursor-pointer hover:border-white/10 hover:scale-[1.005]'
                    : 'bg-slate-950/40 border-white/2 opacity-60 cursor-not-allowed'
              }`}
            >
              {active && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
              )}

              <div className="space-y-3">
                {/* Standardized Theme Header Typography */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black text-slate-200 uppercase tracking-wider group-hover:text-amber-300 transition-colors">
                      {theme.name}
                    </span>
                  </div>

                  <span className={`text-[9px] px-2 py-0.5 rounded-md font-extrabold uppercase border ${theme.badgeStyle}`}>
                    Ab {theme.levelRequired}
                  </span>
                </div>

                {/* Standardized Color bar */}
                <div className={`h-2 rounded-full bg-gradient-to-r ${theme.previewAccent} border border-white/5 w-full shadow-inner`} />

                {/* Standardized description typography */}
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                  {theme.description}
                </p>
              </div>

              {/* Standardized State Indicator Bar at bottom */}
              <div className="flex items-center justify-between pt-3.5 mt-3.5 border-t border-white/5 text-[10px] font-bold">
                {active ? (
                  <div className="flex items-center space-x-1.5 text-amber-400 font-black uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>AKTIVIERT</span>
                  </div>
                ) : unlocked ? (
                  <div className="flex items-center space-x-1.5 text-emerald-400 font-black uppercase tracking-wider">
                    <Unlock className="w-3.5 h-3.5" />
                    <span>FREIGESCHALTET</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1.5 text-slate-500 font-black uppercase tracking-wider">
                    <Lock className="w-3.5 h-3.5" />
                    <span>GESPERRT</span>
                  </div>
                )}

                {/* Standardized Action Buttons */}
                {unlocked ? (
                  active ? (
                    <span className="text-[9px] text-amber-400 flex items-center space-x-1 font-black uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-lg">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>AKTIV</span>
                    </span>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectTheme(theme.id);
                      }}
                      className="px-3 py-1 bg-slate-900/60 hover:bg-amber-500/15 text-slate-300 hover:text-amber-200 rounded-lg transition-all font-black text-[9px] uppercase tracking-wider border border-slate-800"
                    >
                      Aktivieren
                    </button>
                  )
                ) : (
                  <div className="text-[9px] font-black uppercase tracking-wider text-slate-600 bg-slate-950/40 px-2.5 py-1 rounded-lg border border-white/5">
                    GESPERRT
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Standardized Simulator bar */}
      <div className="p-3 bg-slate-900/30 border border-white/5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-3 relative z-10">
        <div className="flex items-center space-x-1.5 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Theme-Simulator</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 justify-end">
          {Object.keys(LEVEL_RANKS).map((lvl) => {
            const isCurrentSim = simulatedLevel === lvl;
            const isActual = actualLevel === lvl;
            return (
              <button
                key={lvl}
                onClick={() => setSimulatedLevel(lvl)}
                className={`px-3 py-1 rounded-xl text-[10px] font-black tracking-wider transition-all border ${
                  isCurrentSim
                    ? 'bg-amber-500/10 text-amber-200 border-amber-500/30 scale-105 z-10 font-black'
                    : 'bg-slate-950/40 hover:bg-slate-900/60 border-white/5 text-slate-500 hover:text-slate-300'
                }`}
                title={isActual ? "Ihr tatsächliches Sprachniveau" : `Simuliere ${lvl}`}
              >
                {lvl} {isActual && '★'}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
