import React, { useState } from 'react';
import {
  BookOpen,
  FileText,
  Settings,
  TrendingUp,
  Plus,
  Save,
  Download,
  CheckCircle,
  AlertTriangle,
  History,
  Award,
  BookMarked,
  Sparkles
} from 'lucide-react';

interface DraftLog {
  draft_index: number;
  text: string;
  cefr_data: {
    cefr_level: string;
    score: number;
    cohesion: number;
    vocabulary: number;
    grammar: number;
    spelling: number;
  };
  timestamp: string;
}

interface Document {
  id: string;
  title: string;
  category: string;
  activeText: string;
  draftLogs: DraftLog[];
}

export default function App() {
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: "leserbrief_medien",
      title: "Leserbrief: Digitale Medien im Unterricht",
      category: "C1 Schreibaufgabe 1",
      activeText: "Sehr geehrte Redaktion,\n\nich schreibe Ihnen bezüglich Ihres Artikels 'Lernen mit dem Tablet' vom 15. Oktober. Als angehender Lehrer halte ich die zunehmende Digitalisierung der Schulen für unumgänglich, jedoch müssen wir die Schattenseiten kritisch betrachten. \n\nEinerseits bieten digitale Unterrichtsmaterialien ungeahnte Möglichkeiten zur Differenzierung und Individualisierung. Lernende können im eigenen Tempo Aufgaben bearbeiten, während Lehrkräfte durch sofortige Auswertungen gezielt unterstützen können. Andererseits besteht die erhebliche Gefahr der sozialen Spaltung und kognitiven Überlastung, wenn Schülerinnen und Schüler ununterbrochen Bildschirmen ausgesetzt sind. Zudem erfordert der sinnvolle Einsatz moderner Medien eine fundierte Medienkompetenz aufseiten der Lehrkräfte, die oft in der Ausbildung vernachlässigt wird. \n\nZusammenfassend lässt sich sagen, dass Tablets herkömmliche Lehr- und Lernmethoden sinnvoll ergänzen, aber keinesfalls die pädagogische Interaktion ersetzen sollten.",
      draftLogs: [
        {
          draft_index: 1,
          text: "Sehr geehrte Redaktion, ich schreibe wegen Artikel. Digitalisierung ist gut aber hat Nachteile. Tablets helfen beim Lernen aber machen Kinder müde. Lehrer müssen fit sein in Computer.",
          cefr_data: {
            cefr_level: "B2",
            score: 72,
            cohesion: 68,
            vocabulary: 75,
            grammar: 70,
            spelling: 76
          },
          timestamp: "2026-08-09T14:22:00Z"
        },
        {
          draft_index: 2,
          text: "Sehr geehrte Redaktion,\n\nich schreibe Ihnen bezüglich Ihres Artikels 'Lernen mit dem Tablet' vom 15. Oktober. Als angehender Lehrer halte ich die zunehmende Digitalisierung der Schulen für unumgänglich, jedoch müssen wir die Schattenseiten kritisch betrachten. \n\nEinerseits bieten digitale Unterrichtsmaterialien ungeahnte Möglichkeiten zur Differenzierung und Individualisierung. Lernende können im eigenen Tempo Aufgaben bearbeiten, während Lehrkräfte durch sofortige Auswertungen gezielt unterstützen können. Andererseits besteht die erhebliche Gefahr der sozialen Spaltung und kognitiven Überlastung, wenn Schülerinnen und Schüler ununterbrochen Bildschirmen ausgesetzt sind. Zudem erfordert der sinnvolle Einsatz moderner Medien eine fundierte Medienkompetenz aufseiten der Lehrkräfte, die oft in der Ausbildung vernachlässigt wird. \n\nZusammenfassend lässt sich sagen, dass Tablets herkömmliche Lehr- und Lernmethoden sinnvoll ergänzen, aber keinesfalls die pädagogische Interaktion ersetzen sollten.",
          cefr_data: {
            cefr_level: "C1",
            score: 89,
            cohesion: 88,
            vocabulary: 92,
            grammar: 86,
            spelling: 90
          },
          timestamp: "2026-08-10T11:05:00Z"
        }
      ]
    },
    {
      id: "eroerterung_ki",
      title: "Erörterung: Künstliche Intelligenz im Alltag",
      category: "C1 Schreibaufgabe 2",
      activeText: "Die rasante Entwicklung der Künstlichen Intelligenz (KI) beeinflusst heutzutage nahezu alle Lebensbereiche. Es stellt sich die grundlegende Frage, inwieweit KI-Systeme den menschlichen Alltag erleichtern oder ob sie unkontrollierbare Risiken für unsere Gesellschaft bergen.",
      draftLogs: [
        {
          draft_index: 1,
          text: "Die rasante Entwicklung der Künstlichen Intelligenz (KI) beeinflusst heutzutage nahezu alle Lebensbereiche. Es stellt sich die grundlegende Frage, inwieweit KI-Systeme den menschlichen Alltag erleichtern oder ob sie unkontrollierbare Risiken für unsere Gesellschaft bergen.",
          cefr_data: {
            cefr_level: "C1",
            score: 85,
            cohesion: 84,
            vocabulary: 86,
            grammar: 85,
            spelling: 85
          },
          timestamp: "2026-08-10T09:15:00Z"
        }
      ]
    }
  ]);

  const [activeDocId, setActiveDocId] = useState<string>("leserbrief_medien");
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  const activeDoc = documents.find(doc => doc.id === activeDocId) || documents[0];

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDocuments(prevDocs =>
      prevDocs.map(doc =>
        doc.id === activeDocId ? { ...doc, activeText: e.target.value } : doc
      )
    );
  };

  const handleSaveDraft = () => {
    setIsSaving(true);
    // Simulate Tauri save_draft invocation
    setTimeout(() => {
      setIsSaving(false);

      const newIndex = activeDoc.draftLogs.length + 1;
      const simulatedCefr = {
        cefr_level: "C1",
        score: Math.min(95, 85 + Math.floor(Math.random() * 10)),
        cohesion: Math.min(95, 82 + Math.floor(Math.random() * 12)),
        vocabulary: Math.min(95, 85 + Math.floor(Math.random() * 10)),
        grammar: Math.min(95, 80 + Math.floor(Math.random() * 15)),
        spelling: Math.min(95, 88 + Math.floor(Math.random() * 8))
      };

      const newLog: DraftLog = {
        draft_index: newIndex,
        text: activeDoc.activeText,
        cefr_data: simulatedCefr,
        timestamp: new Date().toISOString()
      };

      setDocuments(prevDocs =>
        prevDocs.map(doc =>
          doc.id === activeDocId
            ? { ...doc, draftLogs: [...doc.draftLogs, newLog] }
            : doc
        )
      );

      triggerToast("Entwurf erfolgreich in SchreibFlussVault gesichert!");
    }, 800);
  };

  const handleExportCSV = () => {
    setIsExporting(true);
    // Simulate Tauri export_analytics_csv invocation
    setTimeout(() => {
      setIsExporting(false);
      triggerToast("Verlauf als analytics_history.csv in ~/Documents/SchreibFlussVault/ exportiert!");
    }, 1000);
  };

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const activeMetrics = activeDoc.draftLogs[activeDoc.draftLogs.length - 1]?.cefr_data || {
    cefr_level: "Keine Daten",
    score: 0,
    cohesion: 0,
    vocabulary: 0,
    grammar: 0,
    spelling: 0
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* macOS Style Overlay Title Bar */}
      <div className="h-10 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 drag-region shrink-0">
        <div className="flex items-center space-x-2">
          {/* macOS window controls */}
          <div className="flex space-x-1.5 mr-4">
            <span className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 inline-block transition-colors cursor-pointer"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 inline-block transition-colors cursor-pointer"></span>
            <span className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 inline-block transition-colors cursor-pointer"></span>
          </div>
          <BookMarked className="w-4 h-4 text-teal-400" />
          <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">SchreibFluss C1 • Native Editor</span>
        </div>
        <div className="text-xs text-slate-400 bg-slate-950 px-3 py-1 rounded-md border border-slate-800 flex items-center space-x-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
          <span>Tauri Vault Backend Aktiv</span>
        </div>
        <div className="w-20"></div> {/* Spacer to align */}
      </div>

      {/* Main Layout Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Navigation and Documents */}
        <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-400">Dateien & Vorlagen</span>
              <button className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-white transition-all">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-400 flex items-center space-x-1.5 bg-slate-950/50 p-2 rounded-md border border-slate-800/50">
              <BookOpen className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span className="truncate">C1 Vorbereitung aktiv</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {documents.map(doc => {
              const isActive = doc.id === activeDocId;
              const latestScore = doc.draftLogs[doc.draftLogs.length - 1]?.cefr_data.score;
              const latestLevel = doc.draftLogs[doc.draftLogs.length - 1]?.cefr_data.cefr_level;
              return (
                <button
                  key={doc.id}
                  onClick={() => setActiveDocId(doc.id)}
                  className={`w-full text-left p-3 rounded-lg flex flex-col space-y-1 transition-all ${
                    isActive
                      ? 'bg-teal-950/40 border border-teal-800 text-teal-50 text-shadow-sm'
                      : 'hover:bg-slate-800/60 border border-transparent text-slate-300'
                  }`}
                >
                  <div className="flex items-center space-x-2 justify-between w-full">
                    <span className="font-semibold text-xs truncate flex-1">{doc.title}</span>
                    {latestLevel && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                        {latestLevel}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span className="truncate">{doc.category}</span>
                    {latestScore && <span>Score: {latestScore}%</span>}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sidebar Footer with Export Actions */}
          <div className="p-3 border-t border-slate-800 bg-slate-950/40 space-y-2">
            <button
              onClick={handleExportCSV}
              disabled={isExporting}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-200 hover:text-white rounded-lg text-xs font-semibold transition-all disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-teal-400" />
              <span>{isExporting ? 'Exportiere...' : 'Analysen exportieren'}</span>
            </button>
            <div className="text-[10px] text-slate-500 text-center">
              Speichert analytics_history.csv
            </div>
          </div>
        </div>

        {/* Central Writing Markdown Editor Area */}
        <div className="flex-1 flex flex-col bg-slate-950">
          <div className="h-14 border-b border-slate-800 px-6 flex items-center justify-between bg-slate-900/40 shrink-0">
            <div className="flex items-center space-x-3">
              <FileText className="w-4 h-4 text-teal-400" />
              <h1 className="text-sm font-semibold tracking-wide">{activeDoc.title}</h1>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="flex items-center space-x-2 py-1.5 px-3 bg-teal-600 hover:bg-teal-500 active:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-teal-900/20 transition-all disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Sichere...' : 'Entwurf speichern'}</span>
              </button>
            </div>
          </div>

          {/* Actual Editor Component */}
          <div className="flex-1 p-6 flex flex-col">
            <div className="flex-1 relative border border-slate-800 rounded-xl overflow-hidden bg-slate-900/20 focus-within:border-teal-800 transition-all flex flex-col">
              <div className="h-8 bg-slate-900/60 border-b border-slate-800/80 px-4 flex items-center justify-between shrink-0">
                <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">Active Draft (Markdown Format)</span>
                <span className="text-[10px] text-slate-500">{activeDoc.activeText.length} Zeichen</span>
              </div>
              <textarea
                value={activeDoc.activeText}
                onChange={handleTextChange}
                placeholder="Schreiben Sie Ihren C1 Aufsatz hier..."
                className="flex-1 bg-transparent p-4 text-sm leading-relaxed text-slate-200 outline-none resize-none overflow-y-auto placeholder:text-slate-600 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Right Panel - CEFR Real-Time Feedback & Draft Logs */}
        <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col overflow-y-auto shrink-0">
          {/* CEFR Level Headline */}
          <div className="p-4 border-b border-slate-800 bg-slate-950/20">
            <div className="flex items-center space-x-2 mb-3">
              <Award className="w-4 h-4 text-teal-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">CEFR Analyse (Deutsch C1)</span>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-800 rounded-xl p-4 flex items-center space-x-4">
              <div className="w-14 h-14 rounded-full bg-teal-500/10 border border-teal-500/30 flex flex-col items-center justify-center">
                <span className="text-[10px] text-teal-400 font-semibold uppercase leading-none">Grad</span>
                <span className="text-lg font-bold text-teal-300 leading-none mt-1">{activeMetrics.cefr_level}</span>
              </div>
              <div className="flex-1">
                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>Gesamtbewertung</span>
                  <span className="font-bold text-teal-400">{activeMetrics.score}%</span>
                </div>
                <div className="w-full bg-slate-700/50 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full transition-all duration-500"
                    style={{ width: `${activeMetrics.score}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Metric Scores */}
          <div className="p-4 border-b border-slate-800 space-y-3.5">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">Kriterienbewertung</span>

            <div className="space-y-3">
              {/* Cohesion */}
              <div className="space-y-1">
                <div className="text-xs flex items-center justify-between">
                  <span className="text-slate-400">Kohärenz & Kohäsion</span>
                  <span className="font-semibold text-slate-300">{activeMetrics.cohesion}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                  <div className="bg-teal-500 h-full" style={{ width: `${activeMetrics.cohesion}%` }}></div>
                </div>
              </div>

              {/* Vocabulary */}
              <div className="space-y-1">
                <div className="text-xs flex items-center justify-between">
                  <span className="text-slate-400">Wortschatzspektrum</span>
                  <span className="font-semibold text-slate-300">{activeMetrics.vocabulary}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                  <div className="bg-teal-500 h-full" style={{ width: `${activeMetrics.vocabulary}%` }}></div>
                </div>
              </div>

              {/* Grammar */}
              <div className="space-y-1">
                <div className="text-xs flex items-center justify-between">
                  <span className="text-slate-400">Grammatische Genauigkeit</span>
                  <span className="font-semibold text-slate-300">{activeMetrics.grammar}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                  <div className="bg-teal-500 h-full" style={{ width: `${activeMetrics.grammar}%` }}></div>
                </div>
              </div>

              {/* Spelling */}
              <div className="space-y-1">
                <div className="text-xs flex items-center justify-between">
                  <span className="text-slate-400">Orthographie (Rechtschreibung)</span>
                  <span className="font-semibold text-slate-300">{activeMetrics.spelling}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                  <div className="bg-teal-500 h-full" style={{ width: `${activeMetrics.spelling}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Historical Draft Logs */}
          <div className="p-4 flex-1 flex flex-col min-h-[220px]">
            <div className="flex items-center space-x-2 mb-3 shrink-0">
              <History className="w-4 h-4 text-teal-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Historie der Entwürfe</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 max-h-[240px] pr-1">
              {activeDoc.draftLogs.map((log) => (
                <div
                  key={log.draft_index}
                  className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-xl space-y-1.5 hover:border-slate-700/80 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-teal-400">Entwurf #{log.draft_index}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-slate-800 text-slate-300 border border-slate-700/50">
                      {log.cefr_data.cefr_level}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 italic">
                    "{log.text}"
                  </p>
                  <div className="flex items-center justify-between text-[9px] text-slate-500 pt-1 border-t border-slate-900">
                    <span>{new Date(log.timestamp).toLocaleDateString('de-DE')} {new Date(log.timestamp).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="font-semibold">Score: {log.cefr_data.score}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Global Notifications/Toast Popups */}
      {showToast && (
        <div className="absolute bottom-6 right-6 max-w-sm bg-slate-900 border border-teal-800 text-teal-100 px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-3 animate-bounce">
          <Sparkles className="w-5 h-5 text-teal-400 shrink-0" />
          <div className="text-xs font-medium leading-normal">{showToast}</div>
        </div>
      )}
    </div>
  );
}
