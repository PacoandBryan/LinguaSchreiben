import React from 'react';
import { BookOpen, Plus, Download } from 'lucide-react';

export default function Sidebar({
  documents = [],
  activeDocId,
  setActiveDocId,
  handleExportCSV,
  isExporting = false,
  onNewDocClick
}) {
  // Defensive normalization
  const safeDocs = Array.isArray(documents) ? documents : [];

  return (
    <div className="w-64 glass-panel border-r border-slate-800/40 flex flex-col shrink-0 relative overflow-hidden h-full">
      {/* Background sapphire glow */}
      <div className="absolute top-[-100px] left-[-100px] w-[300px] h-[300px] rounded-full ambient-glow-sapphire pointer-events-none z-0" />

      {/* Spatial Breathability & High-Legibility Title Area */}
      <div className="p-5 border-b border-white/5 relative z-10 shrink-0">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-[10px] tracking-[0.2em] font-bold uppercase text-slate-400">Dateien & Vorlagen</span>
          <button
            onClick={onNewDocClick}
            className="p-2 bg-white/2 hover:bg-white/5 active:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all scale-100 hover:scale-[1.05] active:scale-[0.95]"
            title="Neues Dokument erstellen (Cmd+N)"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="text-xs text-slate-300 flex items-center space-x-2.5 bg-white/3 p-3 rounded-2xl border border-white/5 shadow-inner">
          <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-semibold truncate">C1 Vorbereitung aktiv</span>
        </div>
      </div>

      {/* List of documents with spacing, negative space, and butter-smooth premium micro-interactions */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 relative z-10">
        {safeDocs.map((doc) => {
          if (!doc) return null;
          const isActive = doc.id === activeDocId;
          const latestScore = doc.draftLogs && doc.draftLogs.length > 0 ? doc.draftLogs[doc.draftLogs.length - 1]?.cefr_data?.score : null;
          const latestLevel = doc.draftLogs && doc.draftLogs.length > 0 ? doc.draftLogs[doc.draftLogs.length - 1]?.cefr_data?.cefr_level : null;

          return (
            <button
              key={doc.id}
              onClick={() => setActiveDocId(doc.id)}
              className={`w-full text-left p-4 rounded-2xl flex flex-col space-y-2 transition-all duration-300 border scale-100 hover:scale-[1.01] active:scale-[0.98] ${
                isActive
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-200 shadow-lg shadow-amber-950/20'
                  : 'bg-white/2 hover:bg-white/4 border-transparent text-slate-300 hover:text-slate-100 hover:shadow-md'
              }`}
            >
              <div className="flex items-center space-x-2 justify-between w-full">
                <span className="font-bold text-xs truncate flex-1 leading-normal">{doc.title || "Unbenanntes Dokument"}</span>
                {latestLevel && (
                  <span className="text-[9px] px-2 py-0.5 rounded-md font-black bg-amber-500/10 text-amber-300 border border-amber-500/20 tracking-wider">
                    {latestLevel}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-[9px] font-bold text-slate-500">
                <span className="truncate tracking-widest uppercase">{doc.category || "Allgemein"}</span>
                {latestScore !== null && latestScore !== undefined && (
                  <span className="text-slate-400 font-extrabold">Score: {latestScore}%</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Sidebar Footer with Spatial Breathability */}
      <div className="p-5 border-t border-white/5 bg-slate-950/40 relative z-10 shrink-0">
        <button
          onClick={handleExportCSV}
          disabled={isExporting}
          className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:from-amber-600 active:to-amber-700 text-slate-950 rounded-2xl text-xs font-black tracking-wider uppercase shadow-xl shadow-amber-500/5 hover:shadow-amber-500/15 active:shadow-none transition-all duration-300 disabled:opacity-50 scale-100 hover:scale-[1.01] active:scale-[0.98]"
        >
          <Download className="w-4 h-4 text-slate-950 stroke-[2.5]" />
          <span>{isExporting ? 'EXPORTIERE...' : 'ANALYSEN EXPORTIEREN'}</span>
        </button>
        <div className="text-[9px] tracking-[0.2em] font-black text-slate-500 text-center mt-3 uppercase">
          Speichert analytics_history.csv
        </div>
      </div>
    </div>
  );
}
