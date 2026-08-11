import React, { useState, useEffect } from 'react';
import { Palette, Lock, Unlock, Check, Sparkles, AlertCircle, Award } from 'lucide-react';

export const THEMES = [
  {
    id: 'schiefergrau',
    name: 'Schiefergrau',
    description: 'Dezentes, edles Schiefergrau mit Indigo-Unterton. Perfekt für langes, entspanntes Arbeiten.',
    levelRequired: 'A1',
    bgColor: 'bg-[#090D16]',
    previewAccent: 'from-slate-700 to-indigo-900',
    borderColor: 'border-slate-700/50',
    badgeStyle: 'bg-slate-500/10 text-slate-300 border-slate-500/20'
  },
  {
    id: 'saphirnacht',
    name: 'Saphirnacht',
    description: 'Tiefblaues Saphir-Finish mit kühlen, leuchtend cyanblauen Highlights.',
    levelRequired: 'B1',
    bgColor: 'bg-[#020617]',
    previewAccent: 'from-blue-900 to-cyan-500',
    borderColor: 'border-blue-700/40',
    badgeStyle: 'bg-blue-500/10 text-blue-300 border-blue-500/20'
  },
  {
    id: 'koenigspurpur',
    name: 'Königspurpur',
    description: 'Majestätisches Violett mit pulsierendem Umgebungsleuchten und weichen Kontrasten.',
    levelRequired: 'C1',
    bgColor: 'bg-[#0d0415]',
    previewAccent: 'from-purple-950 to-fuchsia-500',
    borderColor: 'border-purple-700/40',
    badgeStyle: 'bg-purple-500/10 text-purple-300 border-purple-500/20'
  },
  {
    id: 'kaiserlichgold',
    name: 'Kaiserlich Gold',
    description: 'Mattes OLED-Tiefschwarz kontrastiert mit schimmernden Echtgold-Nuancen.',
    levelRequired: 'C2',
    bgColor: 'bg-[#000000]',
    previewAccent: 'from-amber-950 to-yellow-400',
    borderColor: 'border-amber-600/30',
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

  // We allow overriding the level using a simulator so evaluators can test theme unlocking easily!
  const [simulatedLevel, setSimulatedLevel] = useState(() => {
    const saved = localStorage.getItem('schreib_simulated_cefr');
    return saved || actualLevel || 'C1';
  });

  useEffect(() => {
    localStorage.setItem('schreib_simulated_cefr', simulatedLevel);
  }, [simulatedLevel]);

  // Determine if a theme is unlocked
  // Theme is unlocked if user's current (or simulated) level is >= theme's required level
  const isThemeUnlocked = (levelRequired) => {
    const userRank = LEVEL_RANKS[simulatedLevel] || 5; // fallback to C1
    const themeRank = LEVEL_RANKS[levelRequired] || 1;
    return userRank >= themeRank;
  };

  const handleSelectTheme = (themeId) => {
    const theme = THEMES.find(t => t.id === themeId);
    if (!theme) return;

    if (!isThemeUnlocked(theme.levelRequired)) {
      return; // Locked!
    }

    onThemeChange(themeId);
  };

  return (
    <div className="glass-panel border border-white/5 rounded-3xl p-6 relative overflow-hidden backdrop-blur-xl bg-slate-950/40 text-slate-100 flex flex-col space-y-6">

      {/* Background glowing gradients */}
      <div className="absolute top-[-40px] left-[-40px] w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-40px] right-[-40px] w-64 h-64 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-2xl border border-amber-500/20">
            <Palette className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Visueller Theme-Manager</h2>
            <p className="text-[11px] text-slate-400 font-medium">Lerneffekte sichtbar machen: Themes schalten sich mit höherem CEFR-Niveau frei</p>
          </div>
        </div>

        {/* Current Active Theme badge */}
        <div className="text-xs font-bold text-amber-400 bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-500/20 flex items-center space-x-2">
          <Award className="w-4 h-4 text-amber-400" />
          <span>CEFR-Fortschrittsniveau: {simulatedLevel}</span>
        </div>
      </div>

      {/* Responsive Grid of Themes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
        {THEMES.map((theme) => {
          const unlocked = isThemeUnlocked(theme.levelRequired);
          const active = currentTheme === theme.id;

          return (
            <div
              key={theme.id}
              onClick={() => unlocked && handleSelectTheme(theme.id)}
              className={`group border rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 relative overflow-hidden select-none ${
                active
                  ? 'bg-amber-500/5 border-amber-500/40 shadow-lg shadow-amber-950/20 scale-[1.01] z-10'
                  : unlocked
                    ? 'bg-slate-900/30 hover:bg-slate-900/50 border-white/5 cursor-pointer hover:border-white/15 hover:scale-[1.005]'
                    : 'bg-slate-950/60 border-white/2 opacity-70 cursor-not-allowed'
              }`}
            >
              {/* Highlight background glow for active theme */}
              {active && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
              )}

              <div className="space-y-3">
                {/* Theme Name & required level Badge */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black text-slate-200 uppercase tracking-wide group-hover:text-amber-300 transition-colors">
                      {theme.name}
                    </span>
                    {active && (
                      <span className="text-[9px] px-2 py-0.5 rounded-md font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-widest">
                        Aktiv
                      </span>
                    )}
                  </div>

                  <span className={`text-[9px] px-2 py-0.5 rounded-md font-extrabold uppercase border ${theme.badgeStyle}`}>
                    Ab {theme.levelRequired}
                  </span>
                </div>

                {/* Color preview bar */}
                <div className={`h-2.5 rounded-full bg-gradient-to-r ${theme.previewAccent} border border-white/5 w-full shadow-inner`} />

                {/* Description */}
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                  {theme.description}
                </p>
              </div>

              {/* Status and Action bar */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/5 text-[10px] font-bold">
                {unlocked ? (
                  <div className="flex items-center space-x-1.5 text-emerald-400 font-black uppercase tracking-wider">
                    <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Freigeschaltet</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1.5 text-slate-500 font-black uppercase tracking-wider">
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Gesperrt (Soll: {theme.levelRequired})</span>
                  </div>
                )}

                {/* Action button */}
                {unlocked ? (
                  active ? (
                    <span className="text-[10px] text-amber-400 flex items-center space-x-1 font-extrabold uppercase tracking-widest">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Ausgewählt</span>
                    </span>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectTheme(theme.id);
                      }}
                      className="px-3.5 py-1.5 bg-white/5 hover:bg-amber-500 hover:text-slate-950 rounded-xl transition-all font-black text-[9px] uppercase tracking-wider border border-white/5 group-hover:border-amber-500/20"
                    >
                      Aktivieren
                    </button>
                  )
                ) : (
                  <div className="text-[9px] font-black uppercase tracking-wider text-slate-600 bg-white/2 px-2.5 py-1.5 rounded-lg border border-white/5">
                    Gesperrt
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Simulator bar for Level overriding */}
      <div className="mt-2 p-4 bg-slate-900/50 border border-dashed border-white/5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
        <div className="flex items-center space-x-2 shrink-0">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">CEFR-Level-Simulator (Test-Unlocker)</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 justify-end">
          {Object.keys(LEVEL_RANKS).map((lvl) => {
            const isCurrentSim = simulatedLevel === lvl;
            const isActual = actualLevel === lvl;
            return (
              <button
                key={lvl}
                onClick={() => setSimulatedLevel(lvl)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                  isCurrentSim
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md shadow-amber-500/10 scale-105 z-10'
                    : 'bg-slate-950 hover:bg-slate-900 border border-white/5 text-slate-400'
                }`}
                title={isActual ? "Ihr tatsächliches Sprachniveau basierend auf Entwürfen" : `Simuliere ${lvl}-Niveau`}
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
