import React from 'react';
import { Award, History, Sparkles, AlertTriangle, CheckCircle, Flame } from 'lucide-react';
import CefrGauge from './CefrGauge';

export default function EvaluationSidebar({ activeDoc, onFixError, mcpTasks = [] }) {
  // Defensive normalization
  const activeLogs = activeDoc?.draftLogs || [];
  const latestLog = activeLogs[activeLogs.length - 1];

  const activeMetrics = latestLog?.cefr_data || {
    cefr_level: "A1",
    score: 0,
    aufgabe: 0,
    cohesion: 0,
    vocabulary: 0,
    grammar: 0,
    spelling: 0,
    errors: []
  };

  const errors = Array.isArray(activeMetrics.errors) ? activeMetrics.errors : [];
  const safeMcpTasks = Array.isArray(mcpTasks) ? mcpTasks : [];

  // Map error categories to premium luxury styles for the task list
  const getCategoryStyles = (category) => {
    switch (category) {
      case 'Wortstellung':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/20';
      case 'Kasus & Deklination':
        return 'bg-red-500/10 text-red-300 border-red-500/20';
      case 'Semantik & Register':
        return 'bg-blue-500/10 text-blue-300 border-blue-500/20';
      case 'Konnektoren':
        return 'bg-purple-500/10 text-purple-300 border-purple-500/20';
      default:
        return 'bg-slate-500/10 text-slate-300 border-slate-500/20';
    }
  };

  // Helper to render criteria progress bar with benchmark
  const renderCriteriaBar = (label, value = 0) => {
    const safeValue = typeof value === 'number' ? value : 0;
    return (
      <div className="space-y-1.5 relative group">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span>{label}</span>
          <span className="text-amber-400 font-extrabold">{safeValue}%</span>
        </div>
        <div className="w-full bg-slate-900/80 rounded-full h-2.5 p-[1.5px] border border-white/5 relative overflow-hidden">
          {/* Target marker tick at 80% */}
          <div
            className="absolute top-0 bottom-0 left-[80%] w-[2px] bg-amber-500/80 z-10"
            style={{ boxShadow: '0 0 6px #f59e0b' }}
          />
          <div
            className="bg-gradient-to-r from-amber-500 to-amber-400 h-full rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-500"
            style={{ width: `${safeValue}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[9px] text-slate-500 font-semibold pt-0.5">
          <span>Min. Standard</span>
          <span className={safeValue >= 80 ? "text-emerald-400 font-bold" : "text-amber-400/80 font-bold"}>
            {safeValue >= 80 ? "C1 Benchmark erreicht" : "C1 Ziel: 80%"}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="w-80 glass-panel border-l border-slate-800/40 flex flex-col shrink-0 relative overflow-hidden h-full">
      {/* Background radial violet glow */}
      <div className="absolute bottom-[-100px] right-[-100px] w-[300px] h-[300px] rounded-full ambient-glow-violet pointer-events-none z-0" />

      {/* 1. Central CEFR SVG Gauge Widget with Breathable Padding */}
      <div className="p-5 border-b border-white/5 relative z-10 shrink-0 bg-slate-950/20">
        <div className="flex items-center space-x-2 mb-4">
          <Award className="w-4 h-4 text-amber-400" />
          <span className="text-[10px] tracking-[0.2em] font-bold uppercase text-slate-400">CEFR ANALYSE (DEUTSCH C1)</span>
        </div>

        <div className="bg-[#05070c]/50 rounded-2xl border border-white/5 shadow-inner backdrop-blur-md">
          <CefrGauge score={activeMetrics.score} cefrLevel={activeMetrics.cefr_level} />
        </div>
      </div>

      {/* Main scrolling sidebar body with breathability */}
      <div className="flex-1 overflow-y-auto space-y-6 p-5 relative z-10">

        {/* 2. C1 Criteria Metric Sliders */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] tracking-[0.2em] font-bold text-slate-400 uppercase">Kriterienbewertung</span>
            <span className="text-[9px] bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded font-black tracking-wider">
              Ziel: 80%+
            </span>
          </div>

          <div className="space-y-4.5 bg-[#05070c]/40 border border-white/5 rounded-2xl p-4.5">
            {renderCriteriaBar("Aufgabe (Task Achievement)", activeMetrics.aufgabe ?? activeMetrics.spelling ?? 82)}
            {renderCriteriaBar("Kohärenz & Logik (Structure)", activeMetrics.cohesion ?? 80)}
            {renderCriteriaBar("Wortschatz (Lexical Resource)", activeMetrics.vocabulary ?? 85)}
            {renderCriteriaBar("Grammatik (Accuracy)", activeMetrics.grammar ?? 78)}
          </div>
        </div>

        {/* 2.5 Real-time MCP Checklist Tasks */}
        {safeMcpTasks.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
              <span className="text-[10px] tracking-[0.2em] font-bold text-slate-400 uppercase">MCP Korrekturziele ({safeMcpTasks.length})</span>
            </div>
            <div className="space-y-3.5 bg-amber-500/5 p-4.5 border border-amber-500/20 rounded-2xl">
              {safeMcpTasks.map((task, idx) => (
                <div key={idx} className="flex items-start space-x-3 text-xs text-slate-300 font-semibold leading-relaxed">
                  <input
                    type="checkbox"
                    className="rounded border-white/10 bg-slate-950 text-amber-500 focus:ring-0 focus:ring-offset-0 w-4 h-4 mt-0.5 cursor-pointer transition-all"
                  />
                  <span>{task}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Actionable Correction Task List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span className="text-[10px] tracking-[0.2em] font-bold text-slate-400 uppercase">Korrektur-Aufgaben ({errors.length})</span>
            </div>
            {errors.length === 0 && (
              <span className="text-[9px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded font-black tracking-wider uppercase">
                Fehlerfrei
              </span>
            )}
          </div>

          <div className="space-y-3.5">
            {errors.length === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col items-center justify-center space-y-2.5">
                <CheckCircle className="w-8 h-8 text-emerald-400 animate-pulse" />
                <span className="text-xs font-black text-emerald-300 uppercase tracking-widest text-[10px]">Exzellente Arbeit!</span>
                <p className="text-[10px] text-slate-400 leading-relaxed max-w-xs font-medium">
                  In diesem Entwurf wurden aktuell keine C1-Korrekturaufgaben mehr gefunden.
                </p>
              </div>
            ) : (
              errors.map((err, i) => {
                if (!err) return null;
                return (
                  <div
                    key={err.id || i}
                    className="p-4 bg-white/2 hover:bg-white/4 border border-white/5 hover:border-white/10 rounded-2xl flex flex-col space-y-3.5 transition-all duration-300 scale-100 hover:scale-[1.01] active:scale-[0.99] shadow-inner"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider border ${getCategoryStyles(err.category)}`}>
                        {err.category || "Fehler"}
                      </span>
                      <span className="text-[10px] tracking-widest font-black text-slate-500 uppercase">Aufgabe #{i+1}</span>
                    </div>

                    <div className="text-[11px] space-y-1.5 leading-relaxed font-semibold">
                      <div className="text-red-400 line-through bg-red-500/5 px-2.5 py-1.5 rounded-xl border border-red-500/10">
                        "{err.original}"
                      </div>
                      <div className="text-emerald-400 font-bold bg-emerald-500/5 px-2.5 py-1.5 rounded-xl border border-emerald-500/10">
                        "{err.replacement}"
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                      {err.explanation}
                    </p>

                    {onFixError && (
                      <button
                        onClick={() => onFixError(err)}
                        className="w-full py-2 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black tracking-wider text-[10px] uppercase rounded-xl shadow-md transition-all duration-300 scale-100 hover:scale-[1.02] active:scale-[0.98]"
                      >
                        <Flame className="w-3.5 h-3.5" />
                        <span>BEHEBEN (Autokorrektur)</span>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 4. Historical Draft Logs (Timeline) */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <History className="w-4 h-4 text-slate-400" />
            <span className="text-[10px] tracking-[0.2em] font-bold uppercase text-slate-400">Verlauf der Entwürfe</span>
          </div>

          <div className="space-y-3">
            {activeLogs.length === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-white/1 border border-dashed border-white/5 text-xs text-slate-500 font-bold uppercase tracking-widest text-[9px]">
                Keine Entwürfe gesichert
              </div>
            ) : (
              activeLogs.map((log) => {
                if (!log) return null;
                const logDate = new Date(log.timestamp);
                const formattedDate = isNaN(logDate.getTime())
                  ? "Vor kurzem"
                  : `${logDate.toLocaleDateString('de-DE')} • ${logDate.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`;

                return (
                  <div
                    key={log.draft_index}
                    className="p-4 bg-white/2 hover:bg-white/4 border border-white/5 rounded-2xl flex flex-col space-y-2 transition-all duration-300 cursor-pointer scale-100 hover:scale-[1.01] active:scale-[0.98]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-amber-200">Entwurf #{log.draft_index}</span>
                      <span className="text-[9px] px-2 py-0.5 rounded font-black bg-amber-500/10 text-amber-300 border border-amber-500/20 tracking-wider">
                        {log.cefr_data?.cefr_level || "C1"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed italic font-medium">
                      "{log.text}"
                    </p>
                    <div className="flex items-center justify-between text-[9px] font-bold text-slate-500 pt-2 border-t border-white/5 uppercase tracking-wider">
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
    </div>
  );
}
