import React from 'react';
import { Award, History } from 'lucide-react';
import Velocimetro from './Velocimetro';

export default function EvaluationSidebar({ activeDoc }) {
  const activeLogs = activeDoc?.draftLogs || [];
  const activeMetrics = activeLogs[activeLogs.length - 1]?.cefr_data || {
    cefr_level: "Keine",
    score: 0,
    cohesion: 0,
    vocabulary: 0,
    grammar: 0,
    spelling: 0
  };

  return (
    <div className="w-80 glass-panel border-l border-slate-800/40 flex flex-col shrink-0 relative overflow-hidden h-full">
      {/* Background violet glow */}
      <div className="absolute bottom-[-100px] right-[-100px] w-[300px] h-[300px] rounded-full ambient-glow-violet pointer-events-none z-0" />

      {/* Velocimetro widget and headliner */}
      <div className="p-4 border-b border-white/5 relative z-10 shrink-0">
        <div className="flex items-center space-x-2 mb-3">
          <Award className="w-4 h-4 text-amber-400" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">CEFR ANALYSE (DEUTSCH C1)</span>
        </div>

        {/* Central interactive semi-circular dial gauge */}
        <div className="bg-white/2 rounded-2xl border border-white/5 shadow-inner">
          <Velocimetro score={activeMetrics.score} cefrLevel={activeMetrics.cefr_level} />
        </div>
      </div>

      {/* C1 Criteria Metric Sliders */}
      <div className="p-4 border-b border-white/5 space-y-4 relative z-10 shrink-0">
        <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase block">Kriterienbewertung</span>

        <div className="space-y-3.5">
          {/* Kohärenz & Kohäsion */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>Kohärenz & Kohäsion</span>
              <span className="text-amber-400 font-bold">{activeMetrics.cohesion}%</span>
            </div>
            <div className="w-full bg-slate-900/80 rounded-full h-1.5 p-[1px] border border-white/5">
              <div
                className="bg-gradient-to-r from-amber-500 to-amber-400 h-full rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-500"
                style={{ width: `${activeMetrics.cohesion}%` }}
              />
            </div>
          </div>

          {/* Wortschatz */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>Wortschatzspektrum</span>
              <span className="text-amber-400 font-bold">{activeMetrics.vocabulary}%</span>
            </div>
            <div className="w-full bg-slate-900/80 rounded-full h-1.5 p-[1px] border border-white/5">
              <div
                className="bg-gradient-to-r from-amber-500 to-amber-400 h-full rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-500"
                style={{ width: `${activeMetrics.vocabulary}%` }}
              />
            </div>
          </div>

          {/* Grammatik */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>Grammatische Genauigkeit</span>
              <span className="text-amber-400 font-bold">{activeMetrics.grammar}%</span>
            </div>
            <div className="w-full bg-slate-900/80 rounded-full h-1.5 p-[1px] border border-white/5">
              <div
                className="bg-gradient-to-r from-amber-500 to-amber-400 h-full rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-500"
                style={{ width: `${activeMetrics.grammar}%` }}
              />
            </div>
          </div>

          {/* Rechtschreibung */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>Orthographie (Rechtschreibung)</span>
              <span className="text-amber-400 font-bold">{activeMetrics.spelling}%</span>
            </div>
            <div className="w-full bg-slate-900/80 rounded-full h-1.5 p-[1px] border border-white/5">
              <div
                className="bg-gradient-to-r from-amber-500 to-amber-400 h-full rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-500"
                style={{ width: `${activeMetrics.spelling}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Historical Draft Logs (Translucent Timeline Nodes) */}
      <div className="p-4 flex-1 flex flex-col overflow-hidden relative z-10">
        <div className="flex items-center space-x-2 mb-3 shrink-0">
          <History className="w-4 h-4 text-slate-400" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Verlauf der Entwürfe</span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {activeLogs.length === 0 ? (
            <div className="p-5 text-center rounded-2xl bg-white/1 border border-dashed border-white/5 text-xs text-slate-500 font-semibold uppercase tracking-wider">
              Keine Entwürfe gesichert
            </div>
          ) : (
            activeLogs.map((log) => {
              const logDate = new Date(log.timestamp);
              const formattedDate = isNaN(logDate.getTime())
                ? "Vor kurzem"
                : `${logDate.toLocaleDateString('de-DE')} • ${logDate.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`;

              return (
                <div
                  key={log.draft_index}
                  className="p-3.5 bg-white/2 hover:bg-white/4 border border-white/5 rounded-2xl flex flex-col space-y-1.5 transition-all duration-300 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-amber-200">Entwurf #{log.draft_index}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-extrabold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      {log.cefr_data?.cefr_level || "C1"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed italic">
                    "{log.text}"
                  </p>
                  <div className="flex items-center justify-between text-[9px] font-bold text-slate-500 pt-1.5 border-t border-white/5">
                    <span>{formattedDate}</span>
                    <span className="text-slate-400">Score: {log.cefr_data?.score || 0}%</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
