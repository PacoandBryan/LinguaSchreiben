import React from 'react';
import { BookOpen, Plus, Download, FileText, Settings, Sparkles } from 'lucide-react';

export default function Sidebar({
  documents = [],
  activeDocId,
  setActiveDocId,
  handleExportCSV,
  isExporting,
  onNewDocClick
}) {
  return (
    <div className="w-64 glass-panel border-r border-slate-800/40 flex flex-col shrink-0 relative overflow-hidden h-full">
      {/* Background sapphire glow */}
      <div className="absolute top-[-100px] left-[-100px] w-[300px] h-[300px] rounded-full ambient-glow-sapphire pointer-events-none z-0" />

      <div className="p-4 border-b border-white/5 relative z-10 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Dateien & Vorlagen</span>
          <button
            onClick={onNewDocClick}
            className="p-1.5 hover:bg-white/5 active:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all"
            title="Neues Dokument erstellen (Cmd+N)"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="text-xs text-slate-300 flex items-center space-x-2 bg-white/3 p-2.5 rounded-xl border border-white/5">
          <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-medium truncate">C1 Vorbereitung aktiv</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 relative z-10">
        {documents.map((doc) => {
          const isActive = doc.id === activeDocId;
          const latestScore = doc.draftLogs && doc.draftLogs.length > 0 ? doc.draftLogs[doc.draftLogs.length - 1]?.cefr_data?.score : null;
          const latestLevel = doc.draftLogs && doc.draftLogs.length > 0 ? doc.draftLogs[doc.draftLogs.length - 1]?.cefr_data?.cefr_level : null;

          return (
            <button
              key={doc.id}
              onClick={() => setActiveDocId(doc.id)}
              className={`w-full text-left p-3.5 rounded-2xl flex flex-col space-y-1.5 transition-all duration-300 border ${
                isActive
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-200 shadow-md shadow-amber-950/20'
                  : 'bg-white/2 hover:bg-white/5 border-transparent text-slate-300 hover:text-slate-100'
              }`}
            >
              <div className="flex items-center space-x-2 justify-between w-full">
                <span className="font-semibold text-xs truncate flex-1 leading-normal">{doc.title}</span>
                {latestLevel && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-md font-extrabold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    {latestLevel}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-[9px] font-semibold text-slate-500">
                <span className="truncate tracking-wide">{doc.category}</span>
                {latestScore && <span className="text-slate-400 font-bold">Score: {latestScore}%</span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-white/5 bg-slate-950/40 relative z-10 shrink-0">
        <button
          onClick={handleExportCSV}
          disabled={isExporting}
          className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:from-amber-600 active:to-amber-700 text-slate-950 rounded-xl text-xs font-black tracking-wide shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 active:shadow-none transition-all duration-300 disabled:opacity-50"
        >
          <Download className="w-4 h-4 text-slate-950 stroke-[2.5]" />
          <span>{isExporting ? 'EXPORTIERE...' : 'ANALYSEN EXPORTIEREN'}</span>
        </button>
        <div className="text-[9px] font-bold text-slate-500 text-center mt-2.5 tracking-wider uppercase">
          Speichert analytics_history.csv
        </div>
      </div>
    </div>
  );
}
