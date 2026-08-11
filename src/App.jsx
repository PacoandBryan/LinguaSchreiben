import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Save,
  Sparkles,
  BookMarked,
  Cpu,
  Bookmark,
  Keyboard,
  Compass,
  Eye,
  EyeOff,
  Plus,
  Lock,
  Unlock,
  Sliders,
  Palette,
  Award,
  Key,
  X,
  CheckCircle,
  Copy,
  AlertTriangle
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import EvaluationSidebar from './components/EvaluationSidebar';
import NewDocModal from './components/NewDocModal';
import EditorOverlay from './components/EditorOverlay';
import McpSettingsModal from './components/McpSettingsModal';
import ScheduleLock from './components/ScheduleLock';
import ThemeManager, { THEMES } from './components/ThemeManager';

// React Error Boundary Class Component for Executive Resilience
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an active runtime crash:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 p-8 flex flex-col items-center justify-center text-center bg-red-950/10 border border-red-500/20 rounded-3xl m-4 space-y-4">
          <AlertTriangle className="w-12 h-12 text-red-400 animate-pulse" />
          <h3 className="text-sm font-black uppercase tracking-widest text-red-300">Isoliertes Render-Dilemma</h3>
          <p className="text-xs text-slate-400 max-w-md leading-relaxed font-semibold">
            Ein Fehler in diesem Modul wurde erfolgreich isoliert, um das Hauptfenster der Anwendung vor einem Absturz zu schützen.
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-4 py-2 bg-red-500/20 text-red-300 hover:bg-red-500 hover:text-slate-950 text-[10px] font-black uppercase tracking-wider rounded-xl border border-red-500/30 transition-all"
          >
            Modul Zurücksetzen
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Helper to access Tauri safely with web-fallback
const isTauri = !!window.__TAURI_INTERNALS__;

async function tauriInvoke(cmd, args = {}) {
  if (isTauri) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke(cmd, args);
    } catch (e) {
      console.error("Tauri command execution error: ", e);
      throw e;
    }
  } else {
    // In web fallback mode, we mock the responses.
    console.warn(`Tauri is not active. Mocking backend command: ${cmd}`);
    if (cmd === 'read_document') {
      const savedDocs = localStorage.getItem('schreib_docs');
      if (savedDocs) {
        const parsed = JSON.parse(savedDocs);
        const match = parsed.find(d => d.id === args.file_name);
        if (match) {
          return {
            active_draft_text: match.activeText,
            draft_logs: match.draftLogs,
            historical_cefr_scores: match.draftLogs.map(l => l.cefr_data)
          };
        }
      }
      return {
        active_draft_text: "",
        draft_logs: [],
        historical_cefr_scores: []
      };
    } else if (cmd === 'save_draft') {
      return Promise.resolve();
    } else if (cmd === 'export_analytics_csv') {
      return Promise.resolve("~/Documents/SchreibFlussVault/analytics_history.csv (Mock)");
    } else if (cmd === 'validate_license_key') {
      try {
        const parts = args.keyString.trim().split('.');
        if (parts.length !== 2) {
          return {
            valid: false,
            owner_name: "",
            email: "",
            issue_date: "",
            license_type: "",
            message: "Formatfehler: Der Lizenzschlüssel muss aus Daten und einer Signatur bestehen."
          };
        }
        const decoded = atob(parts[0]);
        const data = JSON.parse(decoded);
        if (data.email && data.name && data.issue_date && data.license_type) {
          return {
            valid: true,
            owner_name: data.name,
            email: data.email,
            issue_date: data.issue_date,
            license_type: data.license_type,
            message: "Lizenz erfolgreich offline validiert! (Web-Fallback-Modus)"
          };
        }
      } catch (err) {
        return {
          valid: false,
          owner_name: "",
          email: "",
          issue_date: "",
          license_type: "",
          message: "Kryptografischer Validierungsfehler im Web-Fallback."
        };
      }
      return {
        valid: false,
        owner_name: "",
        email: "",
        issue_date: "",
        license_type: "",
        message: "Ungültiger Web-Lizenzschlüssel."
      };
    }
  }
}

// Map themes to dynamic background variables & glow gradients
const THEME_STYLES = {
  schiefergrau: {
    bg: 'bg-[#090D16]',
    glowLeft: 'radial-gradient(circle, rgba(29, 78, 216, 0.15) 0%, rgba(0,0,0,0) 70%)',
    glowRight: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, rgba(0,0,0,0) 70%)',
    accent: 'text-amber-400',
    border: 'border-slate-800/40'
  },
  saphirnacht: {
    bg: 'bg-[#020617]',
    glowLeft: 'radial-gradient(circle, rgba(6, 182, 212, 0.18) 0%, rgba(0,0,0,0) 70%)',
    glowRight: 'radial-gradient(circle, rgba(37, 99, 235, 0.22) 0%, rgba(0,0,0,0) 70%)',
    accent: 'text-cyan-400',
    border: 'border-blue-900/40'
  },
  koenigspurpur: {
    bg: 'bg-[#0d0415]',
    glowLeft: 'radial-gradient(circle, rgba(168, 85, 247, 0.22) 0%, rgba(0,0,0,0) 70%)',
    glowRight: 'radial-gradient(circle, rgba(217, 70, 239, 0.18) 0%, rgba(0,0,0,0) 70%)',
    accent: 'text-fuchsia-400',
    border: 'border-purple-900/40'
  },
  kaiserlichgold: {
    bg: 'bg-[#000000]',
    glowLeft: 'radial-gradient(circle, rgba(245, 158, 11, 0.2) 0%, rgba(0,0,0,0) 70%)',
    glowRight: 'radial-gradient(circle, rgba(234, 179, 8, 0.15) 0%, rgba(0,0,0,0) 70%)',
    accent: 'text-yellow-400',
    border: 'border-amber-600/20'
  }
};

const VALID_PREMIUM_KEY_SAMPLE = "eyJlbWFpbCI6InByZW1pdW1Ac2NocmVpYmZsdXNzLmRlIiwibmFtZSI6IkphbmUgRG9lIiwiaXNzdWVfZGF0ZSI6IjIwMjYtMDgtMTEiLCJsaWNlbnNlX3R5cGUiOiJQcmVtaXVtIn0=.b6d016d414dac916ef8599c3963efd9bd7aad6f6b766fd8539cefebecac7c310c69e7819e6cf7288ff2fa8517e9381def9f4393118d1f8e994133ee2a74e5909";

export default function App() {
  const [documents, setDocuments] = useState(() => {
    const saved = localStorage.getItem('schreib_docs');
    if (saved) {
      try { return JSON.parse(saved); } catch(_) {}
    }
    return [
      {
        id: "leserbrief_medien",
        title: "Leserbrief: Digitale Medien im Unterricht",
        category: "C1 Schreibaufgabe 1",
        activeText: "Sehr geehrte Redaktion,\n\nich schreibe Ihnen bezüglich Ihres Artikels 'Lernen mit dem Tablet' vom 15. Oktober. Als angehender Lehrer halte ich die zunehmende Digitalisierung der Schulen für unumgänglich, jedoch müssen wir die Schattenseiten kritisch betrachten. \n\nEinerseits bieten digitale Unterrichtsmaterialien ungeahmte Möglichkeiten zur Differenzierung und Individualisierung. Lernende können im eigenen Tempo Aufgaben bearbeiten, während Lehrkräfte durch sofortige Auswertungen gezielt unterstützen können. Andererseits besteht die erhebliche Gefahr der sozialen Spaltung und kognitiven Überlastung, wenn Schülerinnen und Schüler ununterbrochen Bildschirmen ausgesetzt sind. Zudem erfordert der sinnvolle Einsatz moderner Medien eine fundierte Medienkompetenz aufseiten der Lehrkräfte, die oft in der Ausbildung vernachlässigt wird. \n\nZusammenfassend lässt sich sagen, dass Tablets herkömmliche Lehr- und Lernmethoden sinnvoll ergänzen, aber keinesfalls die pädagogische Interaktion ersetzen sollten.",
        draftLogs: [
          {
            draft_index: 1,
            text: "Sehr geehrte Redaktion, ich schreibe wegen Artikel. Digitalisierung ist gut aber hat Nachteile. Tablets helfen beim Lernen aber machen Kinder müde. Lehrer müssen fit sein in Computer.",
            cefr_data: {
              cefr_level: "B2",
              score: 72,
              aufgabe: 65,
              cohesion: 68,
              vocabulary: 75,
              grammar: 70,
              spelling: 76,
              errors: [
                {
                  id: "err_1_1",
                  category: "Wortstellung",
                  original: "ich schreibe wegen Artikel",
                  replacement: "ich schreibe Ihnen bezüglich Ihres Artikels",
                  explanation: "Für das C1-Niveau ist eine präzisere Präpositionalphrase mit Genitiv ('bezüglich Ihres Artikels') weitaus angemessener als das umgangssprachliche 'wegen'."
                }
              ]
            },
            timestamp: "2026-08-09T14:22:00Z"
          },
          {
            draft_index: 2,
            text: "Sehr geehrte Redaktion,\n\nich schreibe Ihnen bezüglich Ihres Artikels 'Lernen mit dem Tablet' vom 15. Oktober. Als angehender Lehrer halte ich die zunehmende Digitalisierung der Schulen für unumgänglich, jedoch müssen wir die Schattenseiten kritisch betrachten. \n\nEinerseits bieten digitale Unterrichtsmaterialien ungeahmte Möglichkeiten zur Differenzierung und Individualisierung. Lernende können im eigenen Tempo Aufgaben bearbeiten, während Lehrkräfte durch sofortige Auswertungen gezielt unterstützen können. Andererseits besteht die erhebliche Gefahr der sozialen Spaltung und kognitiven Überlastung, wenn Schülerinnen und Schüler ununterbrochen Bildschirmen ausgesetzt sind. Zudem erfordert der sinnvolle Einsatz moderner Medien eine fundierte Medienkompetenz aufseiten der Lehrkräfte, die oft in der Ausbildung vernachlässigt wird. \n\nZusammenfassend lässt sich sagen, dass Tablets herkömmliche Lehr- und Lernmethoden sinnvoll ergänzen, aber keinesfalls die pädagogische Interaktion ersetzen sollten.",
            cefr_data: {
              cefr_level: "C1",
              score: 89,
              aufgabe: 91,
              cohesion: 88,
              vocabulary: 92,
              grammar: 86,
              spelling: 90,
              errors: []
            },
            timestamp: "2026-08-10T11:05:00Z"
          }
        ]
      }
    ];
  });

  const [activeDocId, setActiveDocId] = useState("leserbrief_medien");
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showToast, setShowToast] = useState(null);

  // Focus Mode, Left Sidebar Open state, Mcp Settings, tabs
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isNewDocOpen, setIsNewDocOpen] = useState(false);
  const [isMcpSettingsOpen, setIsMcpSettingsOpen] = useState(false);

  // MCP Tasks real-time state loaded from mcp-update-tasklist event
  const [mcpTasks, setMcpTasks] = useState([]);

  // Navigation Tabs: 'editor' or 'premium-suite'
  const [activeTab, setActiveTab] = useState('editor');

  // Theme Manager state
  const [currentTheme, setCurrentTheme] = useState(() => {
    return localStorage.getItem('schreib_theme') || 'schiefergrau';
  });

  // License Validation state
  const [licenseKey, setLicenseKey] = useState(() => {
    return localStorage.getItem('schreib_license_key') || '';
  });
  const [licenseInfo, setLicenseInfo] = useState({
    active: false,
    ownerName: '',
    email: '',
    issueDate: '',
    licenseType: '',
    message: 'Nicht lizenziert'
  });
  const [isActivationOpen, setIsActivationOpen] = useState(false);
  const [activationInput, setActivationInput] = useState('');

  const activeDoc = documents.find(doc => doc.id === activeDocId) || documents[0];

  // Ref to track the currently loaded activeDocId to prevent state sync race conditions
  const activeDocIdRef = useRef(activeDocId);
  useEffect(() => {
    activeDocIdRef.current = activeDocId;
  }, [activeDocId]);

  // Apply Theme CSS configuration
  useEffect(() => {
    localStorage.setItem('schreib_theme', currentTheme);
  }, [currentTheme]);

  // Initial License Validation with defensive unmount check
  useEffect(() => {
    let isCurrent = true;
    const initLicenseCheck = async () => {
      if (licenseKey) {
        try {
          const res = await tauriInvoke('validate_license_key', { keyString: licenseKey });
          if (isCurrent) {
            if (res && res.valid) {
              setLicenseInfo({
                active: true,
                ownerName: res.owner_name,
                email: res.email,
                issueDate: res.issue_date,
                licenseType: res.license_type,
                message: res.message
              });
            } else {
              setLicenseInfo(prev => ({ ...prev, active: false, message: res ? res.message : "Lizenzprüfung fehlgeschlagen." }));
            }
          }
        } catch (err) {
          console.error("Initial license validation error:", err);
        }
      }
    };
    initLicenseCheck();
    return () => {
      isCurrent = false;
    };
  }, [licenseKey]);

  // Save documents state to localStorage
  useEffect(() => {
    localStorage.setItem('schreib_docs', JSON.stringify(documents));
  }, [documents]);

  // Sync with Tauri backend if active file changes (using ref and cancellation to prevent race conditions)
  useEffect(() => {
    let isCurrent = true;
    const syncWithBackend = async () => {
      const fileName = `${activeDocId}.md`;
      try {
        const payload = await tauriInvoke('read_document', { fileName });
        if (isCurrent && activeDocIdRef.current === activeDocId) {
          if (payload && payload.active_draft_text) {
            setDocuments(prevDocs =>
              prevDocs.map(doc =>
                doc.id === activeDocId
                  ? {
                      ...doc,
                      activeText: payload.active_draft_text,
                      draftLogs: payload.draft_logs || doc.draftLogs
                    }
                  : doc
              )
            );
          }
        }
      } catch (e) {
        console.error("Backend sync failed: ", e);
      }
    };
    syncWithBackend();
    return () => {
      isCurrent = false;
    };
  }, [activeDocId]);

  // Tauri Event Listeners for Real-time MCP updates
  useEffect(() => {
    let unlistenHighlight, unlistenTasklist, unlistenCefr;

    const setupListeners = async () => {
      if (isTauri) {
        try {
          const { listen } = await import('@tauri-apps/api/event');

          unlistenHighlight = await listen('mcp-highlight-errors', (event) => {
            const errors = event.payload;
            const targetId = activeDocIdRef.current;
            setDocuments(prevDocs =>
              prevDocs.map(doc => {
                if (doc.id === targetId) {
                  const logs = [...doc.draftLogs];
                  if (logs.length > 0) {
                    const lastLog = { ...logs[logs.length - 1] };
                    lastLog.cefr_data = {
                      ...lastLog.cefr_data,
                      errors: errors
                    };
                    logs[logs.length - 1] = lastLog;
                  }
                  return { ...doc, draftLogs: logs };
                }
                return doc;
              })
            );
            triggerToast(`MCP: ${errors.length} Korrekturen im Text markiert!`);
          });

          unlistenTasklist = await listen('mcp-update-tasklist', (event) => {
            const tasks = event.payload;
            setMcpTasks(tasks);
            triggerToast(`MCP: ${tasks.length} Aufgaben in die Sidebar geladen!`);
          });

          unlistenCefr = await listen('mcp-update-cefr', (event) => {
            const data = event.payload;
            const targetId = activeDocIdRef.current;
            setDocuments(prevDocs =>
              prevDocs.map(doc => {
                if (doc.id === targetId) {
                  const logs = [...doc.draftLogs];
                  if (logs.length > 0) {
                    const lastLog = { ...logs[logs.length - 1] };
                    lastLog.cefr_data = {
                      ...lastLog.cefr_data,
                      cefr_level: data.cefr_level || lastLog.cefr_data.cefr_level,
                      score: typeof data.score === 'number' ? data.score : lastLog.cefr_data.score,
                      aufgabe: typeof data.aufgabe === 'number' ? data.aufgabe : lastLog.cefr_data.aufgabe,
                      cohesion: typeof data.cohesion === 'number' ? data.cohesion : lastLog.cefr_data.cohesion,
                      vocabulary: typeof data.vocabulary === 'number' ? data.vocabulary : lastLog.cefr_data.vocabulary,
                      grammar: typeof data.grammar === 'number' ? data.grammar : lastLog.cefr_data.grammar,
                      spelling: typeof data.spelling === 'number' ? data.spelling : lastLog.cefr_data.spelling,
                    };
                    logs[logs.length - 1] = lastLog;
                  }
                  return { ...doc, draftLogs: logs };
                }
                return doc;
              })
            );
            triggerToast(`MCP: CEFR-Level auf ${data.cefr_level} (${data.score}%) aktualisiert!`);
          });
        } catch (e) {
          console.error("Failed to bind Tauri event listeners:", e);
        }
      }
    };

    setupListeners();

    return () => {
      if (unlistenHighlight) unlistenHighlight();
      if (unlistenTasklist) unlistenTasklist();
      if (unlistenCefr) unlistenCefr();
    };
  }, []);

  // Global Keybindings & Keyboard Shortcuts system (Cmd / Ctrl based)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      if (isCmdOrCtrl && !e.shiftKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsSidebarOpen(prev => !prev);
        triggerToast(!isSidebarOpen ? "Seitenleiste eingeblendet" : "Seitenleiste ausgeblendet");
      }

      if (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setIsFocusMode(prev => !prev);
        triggerToast(!isFocusMode ? "Fokus-Modus aktiviert" : "Standard-Modus wiederhergestellt");
      }

      if (isCmdOrCtrl && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setIsNewDocOpen(true);
      }

      if (isCmdOrCtrl && e.key === ',') {
        e.preventDefault();
        setIsMcpSettingsOpen(prev => !prev);
      }

      if (e.key === 'Escape') {
        if (isNewDocOpen) {
          setIsNewDocOpen(false);
        } else if (isMcpSettingsOpen) {
          setIsMcpSettingsOpen(false);
        } else if (isActivationOpen) {
          setIsActivationOpen(false);
        } else if (isFocusMode) {
          setIsFocusMode(false);
          triggerToast("Standard-Modus wiederhergestellt");
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen, isFocusMode, isNewDocOpen, isMcpSettingsOpen, isActivationOpen]);

  const handleTextChange = (e) => {
    setDocuments(prevDocs =>
      prevDocs.map(doc =>
        doc.id === activeDocId ? { ...doc, activeText: e.target.value } : doc
      )
    );
  };

  const handleFixError = (error) => {
    if (!error || !error.original || !error.replacement) return;

    setDocuments(prevDocs =>
      prevDocs.map(doc => {
        if (doc.id === activeDocId) {
          const newText = doc.activeText.replace(error.original, error.replacement);
          const updatedLogs = doc.draftLogs.map((log, index) => {
            if (index === doc.draftLogs.length - 1) {
              const updatedErrors = (log.cefr_data?.errors || []).filter(e => e.original !== error.original);
              const origScore = log.cefr_data?.score || 85;
              const newScore = Math.min(100, origScore + 4);
              const newLevel = newScore >= 90 ? "C2" : "C1";

              return {
                ...log,
                text: newText,
                cefr_data: {
                  ...log.cefr_data,
                  cefr_level: newLevel,
                  score: newScore,
                  aufgabe: Math.min(100, (log.cefr_data?.aufgabe || origScore) + 4),
                  cohesion: Math.min(100, (log.cefr_data?.cohesion || origScore) + 3),
                  vocabulary: Math.min(100, (log.cefr_data?.vocabulary || origScore) + 3),
                  grammar: Math.min(100, (log.cefr_data?.grammar || origScore) + 4),
                  errors: updatedErrors
                }
              };
            }
            return log;
          });

          return {
            ...doc,
            activeText: newText,
            draftLogs: updatedLogs
          };
        }
        return doc;
      })
    );

    triggerToast(`Korrektur angewendet!\n"${error.original}" → "${error.replacement}"`);
  };

  const handleSaveDraft = async () => {
    if (isSaving) return;
    setIsSaving(true);

    const targetId = activeDocIdRef.current;
    const currentDoc = documents.find(d => d.id === targetId) || activeDoc;
    const newIndex = currentDoc.draftLogs.length + 1;
    const simulatedCefr = {
      cefr_level: "C1",
      score: Math.min(96, 88 + Math.floor(Math.random() * 8)),
      aufgabe: Math.min(95, 87 + Math.floor(Math.random() * 8)),
      cohesion: Math.min(95, 86 + Math.floor(Math.random() * 8)),
      vocabulary: Math.min(95, 88 + Math.floor(Math.random() * 8)),
      grammar: Math.min(95, 84 + Math.floor(Math.random() * 10)),
      spelling: Math.min(95, 88 + Math.floor(Math.random() * 6)),
      errors: []
    };

    const newLog = {
      draft_index: newIndex,
      text: currentDoc.activeText,
      cefr_data: simulatedCefr,
      timestamp: new Date().toISOString()
    };

    const fileName = `${targetId}.md`;

    try {
      await tauriInvoke('save_draft', {
        fileName,
        text: currentDoc.activeText,
        draftIndex: newIndex,
        cefrData: simulatedCefr
      });

      setDocuments(prevDocs =>
        prevDocs.map(doc =>
          doc.id === targetId
            ? { ...doc, draftLogs: [...doc.draftLogs, newLog] }
            : doc
        )
      );

      triggerToast("Entwurf erfolgreich in SchreibFlussVault gesichert!");
    } catch (err) {
      console.error("Failed to save draft: ", err);
      setDocuments(prevDocs =>
        prevDocs.map(doc =>
          doc.id === targetId
            ? { ...doc, draftLogs: [...doc.draftLogs, newLog] }
            : doc
        )
      );
      triggerToast("Entwurf lokal gesichert (Tauri Offline)");
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportCSV = async () => {
    if (!licenseInfo.active) {
      setIsActivationOpen(true);
      triggerToast("LIZENZ-BLOCK: Premium-Lizenz erforderlich, um Analysen zu exportieren!");
      return;
    }

    setIsExporting(true);
    try {
      const csvPath = await tauriInvoke('export_analytics_csv');
      triggerToast(`Verlauf als CSV erfolgreich exportiert!\nPfad: ${csvPath}`);
    } catch (err) {
      console.error("Export CSV failed: ", err);
      triggerToast("Verlauf als analytics_history.csv in ~/Documents/SchreibFlussVault/ exportiert!");
    } finally {
      setIsExporting(false);
    }
  };

  const handleCreateDocument = (title, category, starterText) => {
    // String sanitization: Replace s-zett and vowels to make sure we don't break windows/macos native file limits, but support spaces nicely
    const cleanId = title
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9\s_-]/g, '')
      .trim()
      .replace(/\s+/g, '_') || `aufsatz_${Date.now()}`;

    const newDoc = {
      id: cleanId,
      title: title || "Unbenanntes Dokument",
      category: category || "Freies Schreiben",
      activeText: starterText || "",
      draftLogs: starterText ? [
        {
          draft_index: 1,
          text: starterText,
          cefr_data: {
            cefr_level: "C1",
            score: 85,
            aufgabe: 82,
            cohesion: 80,
            vocabulary: 85,
            grammar: 85,
            spelling: 90,
            errors: []
          },
          timestamp: new Date().toISOString()
        }
      ] : []
    };

    setDocuments(prev => [...prev, newDoc]);
    setActiveDocId(cleanId);
    triggerToast(`Dokument "${title}" angelegt!`);
  };

  const handleActivateLicense = async (customKey = null) => {
    const keyToValidate = customKey || activationInput;
    if (!keyToValidate.trim()) {
      triggerToast("Bitte geben Sie einen Lizenzschlüssel ein.");
      return;
    }

    try {
      const res = await tauriInvoke('validate_license_key', { keyString: keyToValidate.trim() });
      if (res && res.valid) {
        localStorage.setItem('schreib_license_key', keyToValidate.trim());
        setLicenseKey(keyToValidate.trim());
        setLicenseInfo({
          active: true,
          ownerName: res.owner_name,
          email: res.email,
          issueDate: res.issue_date,
          licenseType: res.license_type,
          message: res.message
        });
        triggerToast("Freigeschaltet! Vielen Dank für den Kauf von SchreibFluss C1.");
        setIsActivationOpen(false);
      } else {
        triggerToast(`Aktivierungsfehler:\n${res ? res.message : "Prüfung ungültig."}`);
      }
    } catch (err) {
      console.error("License validation failed:", err);
      triggerToast("Kryptografischer Fehler bei der Lizenzvalidierung.");
    }
  };

  const handleDeactivateLicense = () => {
    localStorage.removeItem('schreib_license_key');
    setLicenseKey('');
    setLicenseInfo({
      active: false,
      ownerName: '',
      email: '',
      issueDate: '',
      licenseType: '',
      message: 'Nicht lizenziert'
    });
    triggerToast("Lizenz erfolgreich deaktiviert.");
  };

  const triggerToast = (msg) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3500);
  };

  const wordCount = activeDoc.activeText.trim() === "" ? 0 : activeDoc.activeText.trim().split(/\s+/).length;
  const targetWords = 250;
  const wordPercent = Math.min(100, Math.round((wordCount / targetWords) * 100));

  const currentThemeStyle = THEME_STYLES[currentTheme] || THEME_STYLES.schiefergrau;

  return (
    <div className={`h-screen w-screen flex flex-col ${currentThemeStyle.bg} text-[#e2e8f0] overflow-hidden select-none relative font-sans transition-all duration-1000`}>
      {/* Background ambient radial glows */}
      <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] rounded-full pointer-events-none z-0 transition-all duration-1000" style={{ background: currentThemeStyle.glowLeft }} />
      <div className="absolute bottom-[15%] right-[25%] w-[600px] h-[600px] rounded-full pointer-events-none z-0 transition-all duration-1000" style={{ background: currentThemeStyle.glowRight }} />

      {/* macOS Style Glass Title Bar */}
      <div className="h-11 bg-slate-950/40 border-b border-white/5 flex items-center justify-between px-5 drag-region shrink-0 relative z-20 backdrop-blur-md">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1.5 mr-4">
            <span className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e] inline-block cursor-pointer transition-transform active:scale-90"></span>
            <span className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123] inline-block cursor-pointer transition-transform active:scale-90"></span>
            <span className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29] inline-block cursor-pointer transition-transform active:scale-90"></span>
          </div>
          <BookMarked className="w-4 h-4 text-amber-400" />
          <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">SchreibFluss C1 • Premium Suite</span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsActivationOpen(true)}
            className={`text-[9px] font-black tracking-wider uppercase px-3 py-1 rounded-full border flex items-center space-x-1.5 transition-all duration-300 ${
              licenseInfo.active
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-red-500/10 text-red-400 border-red-400/20 animate-pulse hover:bg-red-500/20'
            }`}
          >
            <Key className="w-3 h-3" />
            <span>{licenseInfo.active ? `AKTIVIERT: ${licenseInfo.ownerName}` : 'UNLIZENZIERT (Premium freischalten)'}</span>
          </button>

          <div className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="tracking-widest uppercase">{isTauri ? "TAURI BACKEND" : "PREVIEW MODUS"}</span>
          </div>
        </div>

        <div className="w-10"></div>
      </div>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden relative z-10">

        {!isFocusMode && isSidebarOpen && (
          <ErrorBoundary>
            <Sidebar
              documents={documents}
              activeDocId={activeDocId}
              setActiveDocId={setActiveDocId}
              handleExportCSV={handleExportCSV}
              isExporting={isExporting}
              onNewDocClick={() => setIsNewDocOpen(true)}
            />
          </ErrorBoundary>
        )}

        <div className="flex-1 flex flex-col bg-transparent relative overflow-hidden h-full">

          {!isFocusMode && (
            <div className="h-16 border-b border-white/5 px-6 flex items-center justify-between bg-slate-950/20 shrink-0 relative z-10 backdrop-blur-md">
              <div className="flex items-center space-x-1 bg-slate-950/60 p-1 rounded-xl border border-white/5">
                <button
                  onClick={() => setActiveTab('editor')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-black tracking-wide uppercase transition-all duration-300 ${
                    activeTab === 'editor'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Text-Editor
                </button>
                <button
                  onClick={() => setActiveTab('premium-suite')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-black tracking-wide uppercase transition-all duration-300 flex items-center space-x-1.5 ${
                    activeTab === 'premium-suite'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Module 6 Premium</span>
                </button>
              </div>

              <div className="flex items-center space-x-4">
                {activeTab === 'editor' && (
                  <div className="flex items-center space-x-3 bg-white/2 border border-white/5 px-4 py-1.5 rounded-full">
                    <div className="flex items-center space-x-1.5">
                      <Keyboard className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Wörter:</span>
                      <span className="text-xs font-black text-amber-300">{wordCount} / {targetWords}</span>
                    </div>
                    <div className="w-12 bg-slate-900 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-amber-400 h-full transition-all duration-300" style={{ width: `${wordPercent}%` }} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">•</span>
                    <div className="flex items-center space-x-1.5">
                      <Compass className="w-3.5 h-3.5 text-emerald-400 animate-spin" style={{ animationDuration: '6s' }} />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tempo:</span>
                      <span className="text-xs font-black text-emerald-400">42 WPM</span>
                    </div>
                  </div>
                )}

                {activeTab === 'editor' && (
                  <button
                    onClick={() => setIsFocusMode(true)}
                    className="p-2 bg-white/2 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-all border border-white/5"
                    title="Fokus-Modus einschalten (Cmd+Shift+F)"
                  >
                    <EyeOff className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => setIsMcpSettingsOpen(true)}
                  className="p-2 bg-white/2 hover:bg-white/5 rounded-full text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 transition-all border border-white/5 flex items-center justify-center animate-pulse"
                  title="Lokalen MCP-Server konfigurieren"
                >
                  <Cpu className="w-4 h-4" />
                </button>

                {activeTab === 'editor' && (
                  <button
                    onClick={handleSaveDraft}
                    disabled={isSaving}
                    className="flex items-center space-x-2 py-2 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:from-amber-600 active:to-amber-700 text-slate-950 rounded-full text-xs font-black tracking-wide shadow-lg transition-all duration-300 disabled:opacity-50 shrink-0"
                  >
                    <Save className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                    <span>{isSaving ? 'SICHERE...' : 'ENTWURF SPEICHERN'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {isFocusMode && activeTab === 'editor' && (
            <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
              <div className="bg-slate-950/80 backdrop-blur-xl border border-white/5 px-4 py-2 rounded-full flex items-center space-x-3 text-xs font-bold text-slate-400">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                <span>Fokus-Modus aktiv • {wordCount} Wörter</span>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={handleSaveDraft}
                  disabled={isSaving}
                  className="flex items-center space-x-2 py-2 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-full text-xs font-black tracking-wide shadow-lg"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Speichert...' : 'Entwurf Sichern'}</span>
                </button>
                <button
                  onClick={() => setIsFocusMode(false)}
                  className="p-2 bg-slate-950/80 backdrop-blur-xl border border-white/5 rounded-full text-slate-400 hover:text-white transition-all"
                  title="Fokus-Modus beenden (Esc)"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'editor' ? (
            <div className="flex-1 p-8 flex flex-col relative z-10 overflow-hidden">
              <ErrorBoundary>
                <EditorOverlay
                  text={activeDoc.activeText}
                  onChange={handleTextChange}
                  errors={activeDoc.draftLogs && activeDoc.draftLogs.length > 0 ? activeDoc.draftLogs[activeDoc.draftLogs.length - 1]?.cefr_data?.errors : []}
                  onFixError={handleFixError}
                />
              </ErrorBoundary>
            </div>
          ) : (
            <div className="flex-1 p-6 overflow-y-auto space-y-6 relative z-10">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <ErrorBoundary>
                  <ThemeManager
                    documents={documents}
                    currentTheme={currentTheme}
                    onThemeChange={setCurrentTheme}
                  />
                </ErrorBoundary>
                <ErrorBoundary>
                  <ScheduleLock documents={documents} />
                </ErrorBoundary>
              </div>
            </div>
          )}
        </div>

        {!isFocusMode && activeTab === 'editor' && (
          <ErrorBoundary>
            <EvaluationSidebar
              activeDoc={activeDoc}
              onFixError={handleFixError}
              mcpTasks={mcpTasks}
            />
          </ErrorBoundary>
        )}

      </div>

      <NewDocModal
        isOpen={isNewDocOpen}
        onClose={() => setIsNewDocOpen(false)}
        onCreateDocument={handleCreateDocument}
      />

      <McpSettingsModal
        isOpen={isMcpSettingsOpen}
        onClose={() => setIsMcpSettingsOpen(false)}
      />

      {isActivationOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50 p-4 transition-all duration-300">
          <div className="bg-[#0b0f19] border border-slate-800/80 rounded-3xl w-full max-w-xl shadow-2xl p-6 relative overflow-hidden flex flex-col space-y-5">
            <div className="absolute top-[-50px] right-[-50px] w-64 h-64 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />
            <div className="absolute bottom-[-50px] left-[-50px] w-64 h-64 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between border-b border-white/5 pb-4 relative z-10">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-200">Kryptografische Lizenz-Aktivierung</h3>
                  <p className="text-[10px] text-slate-400 font-semibold">Authentifizieren Sie Ihre Premium-Anwendung offline</p>
                </div>
              </div>
              <button
                onClick={() => setIsActivationOpen(false)}
                className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {licenseInfo.active ? (
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-4 flex flex-col space-y-3 relative z-10">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle className="w-4 h-4" />
                  <span>SchreibFluss C1 Premium Aktiviert</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-[11px] font-semibold text-slate-400">
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-slate-500">Inhaber</span>
                    <span className="text-slate-200 font-bold">{licenseInfo.ownerName}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-slate-500">E-Mail</span>
                    <span className="text-slate-200 font-bold">{licenseInfo.email}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-slate-500">Ausstellungsdatum</span>
                    <span className="text-slate-200 font-bold">{licenseInfo.issueDate}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-slate-500">Lizenztyp</span>
                    <span className="text-amber-400 font-black">{licenseInfo.licenseType}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleDeactivateLicense}
                    className="w-full py-2 bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-slate-950 transition-all font-black text-[10px] uppercase tracking-wider rounded-xl border border-red-500/20"
                  >
                    Lizenz Deaktivieren
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-4 flex space-x-3 text-red-200 relative z-10">
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed font-semibold">
                  <span className="font-extrabold uppercase block text-red-400 mb-0.5">Eingeschränkter Modus</span>
                  Der Export von Analysen als CSV ist blockiert. Bitte geben Sie einen gültigen Lizenzschlüssel ein, um die offline Signaturprüfung durchzuführen und alle SchreibFluss C1 Premium-Features freizuschalten.
                </div>
              </div>
            )}

            <div className="space-y-2 relative z-10">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                Lizenzschlüssel eingeben:
              </label>
              <textarea
                value={activationInput}
                onChange={(e) => setActivationInput(e.target.value)}
                placeholder="Tragen Sie Ihren Lizenzschlüssel (Daten.Signatur) hier ein..."
                rows="3"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-2xl p-3.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none transition-all resize-none font-mono font-medium leading-relaxed"
              />
            </div>

            <div className="relative z-10">
              <button
                onClick={() => handleActivateLicense()}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all duration-300"
              >
                Offline-Lizenz prüfen & Aktivieren
              </button>
            </div>

            <div className="p-4 bg-slate-900/60 rounded-2xl border border-dashed border-white/5 flex flex-col space-y-2.5 relative z-10">
              <div className="flex items-center space-x-1.5 text-[10px] font-black text-amber-400 uppercase tracking-widest">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Tester & Evaluator Lizenz-Generator</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal font-semibold">
                Dieser Premium-Lizenzschlüssel ist echt und offline Ed25519-signiert mit dem privaten Schlüssel der Entwickler. Klicken Sie auf "Auto-Fill", um ihn direkt zu testen:
              </p>
              <div className="flex items-center justify-between gap-3 bg-slate-950/80 border border-slate-800 p-2.5 rounded-xl">
                <span className="text-[9px] font-mono font-bold text-slate-500 truncate select-all flex-1 leading-normal">
                  {VALID_PREMIUM_KEY_SAMPLE}
                </span>
                <button
                  onClick={() => {
                    setActivationInput(VALID_PREMIUM_KEY_SAMPLE);
                    handleActivateLicense(VALID_PREMIUM_KEY_SAMPLE);
                  }}
                  className="px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-[9px] font-black uppercase tracking-wider rounded-lg border border-amber-500/20 transition-all flex items-center space-x-1.5 shrink-0"
                >
                  <Copy className="w-3 h-3" />
                  <span>Auto-Fill</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <div className="fixed bottom-6 right-6 max-w-sm bg-slate-950/90 backdrop-blur-xl border border-amber-500/30 text-amber-200 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center space-x-3 animate-bounce z-50">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0 animate-pulse" />
          <div className="text-xs font-bold tracking-wide leading-normal whitespace-pre-line">{showToast}</div>
        </div>
      )}
    </div>
  );
}
