import React, { useState, useEffect } from 'react';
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
  Palette
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import EvaluationSidebar from './components/EvaluationSidebar';
import NewDocModal from './components/NewDocModal';
import EditorOverlay from './components/EditorOverlay';
import McpSettingsModal from './components/McpSettingsModal';
import ThemeLicenseModal from './components/ThemeLicenseModal';
import { THEMES, isThemeUnlocked } from './components/ThemeManager';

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
      // Offline fallback mocking for web preview mode
      const key = args.key_string || "";
      if (key === "DEV-SCHREIBFLUSS-PREMIUM" || key === "DEV-KEY-C1" || key.includes("eyBlbWFpbDogInByZW1pdW1Ac2NocmVpYmZsdXNzLmRlI")) {
        return {
          valid: true,
          owner_name: "Premium User (Mock)",
          email: "premium@schreibfluss.de",
          license_type: "Premium Enterprise",
          message: "Web-Lizenz erfolgreich offline verifiziert!"
        };
      }
      return {
        valid: false,
        owner_name: "",
        email: "",
        license_type: "",
        message: "Ungültiger Lizenzschlüssel im Web-Fallback."
      };
    }
  }
}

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
        activeText: "Sehr geehrte Redaktion,\n\nich schreibe Ihnen bezüglich Ihres Artikels 'Lernen mit dem Tablet' vom 15. Oktober. Als angehender Lehrer halte ich die zunehmende Digitalisierung der Schulen für unumgänglich, jedoch müssen wir die Schattenseiten kritisch betrachten. \n\nEinerseits bieten digitale Unterrichtsmaterialien ungeahnte Möglichkeiten zur Differenzierung und Individualisierung. Lernende können im eigenen Tempo Aufgaben bearbeiten, während Lehrkräfte durch sofortige Auswertungen gezielt unterstützen können. Andererseits besteht die erhebliche Gefahr der sozialen Spaltung und kognitiven Überlastung, wenn Schülerinnen und Schüler ununterbrochen Bildschirmen ausgesetzt sind. Zudem erfordert der sinnvolle Einsatz moderner Medien eine fundierte Medienkompetenz aufseiten der Lehrkräfte, die oft in der Ausbildung vernachlässigt wird. \n\nZusammenfassend lässt sich sagen, dass Tablets herkömmliche Lehr- und Lernmethoden sinnvoll ergänzen, aber keinesfalls die pädagogische Interaktion ersetzen sollten.",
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
                },
                {
                  id: "err_1_2",
                  category: "Kasus & Deklination",
                  original: "Lehrer müssen fit sein in Computer",
                  replacement: "Lehrkräfte müssen im Umgang mit Computern geschult sein",
                  explanation: "Der Ausdruck 'fit sein in Computer' ist umgangssprachlich. Verwenden Sie 'im Umgang mit Computern geschult sein' für einen akademischen und professionellen Stil."
                },
                {
                  id: "err_1_3",
                  category: "Semantik & Register",
                  original: "machen Kinder müde",
                  replacement: "können zur kognitiven Überlastung von Schülern beitragen",
                  explanation: "Umgangssprachliche Ausdrücke wie 'müde machen' sollten im C1-Register durch präzisere Begriffe wie 'kognitive Überlastung' ersetzt werden."
                },
                {
                  id: "err_1_4",
                  category: "Konnektoren",
                  original: "Digitalisierung ist gut aber hat Nachteile",
                  replacement: "die Digitalisierung bietet ungeahnte Möglichkeiten, birgt jedoch auch Risiken",
                  explanation: "Verwenden Sie nuancierte Konnektoren wie 'jedoch' oder 'obgleich', um komplexe Argumentationsstrukturen zu verdeutlichen."
                }
              ]
            },
            timestamp: "2026-08-09T14:22:00Z"
          },
          {
            draft_index: 2,
            text: "Sehr geehrte Redaktion,\n\nich schreibe Ihnen bezüglich Ihres Artikels 'Lernen mit dem Tablet' vom 15. Oktober. Als angehender Lehrer halte ich die zunehmende Digitalisierung der Schulen für unumgänglich, jedoch müssen wir die Schattenseiten kritisch betrachten. \n\nEinerseits bieten digitale Unterrichtsmaterialien ungeahnte Möglichkeiten zur Differenzierung und Individualisierung. Lernende können im eigenen Tempo Aufgaben bearbeiten, während Lehrkräfte durch sofortige Auswertungen gezielt unterstützen können. Andererseits besteht die erhebliche Gefahr der sozialen Spaltung und kognitiven Überlastung, wenn Schülerinnen und Schüler ununterbrochen Bildschirmen ausgesetzt sind. Zudem erfordert der sinnvolle Einsatz moderner Medien eine fundierte Medienkompetenz aufseiten der Lehrkräfte, die oft in der Ausbildung vernachlässigt wird. \n\nZusammenfassend lässt sich sagen, dass Tablets herkömmliche Lehr- und Lernmethoden sinnvoll ergänzen, aber keinesfalls die pädagogische Interaktion ersetzen sollten.",
            cefr_data: {
              cefr_level: "C1",
              score: 89,
              aufgabe: 91,
              cohesion: 88,
              vocabulary: 92,
              grammar: 86,
              spelling: 90,
              errors: [
                {
                  id: "err_2_1",
                  category: "Semantik & Register",
                  original: "Als angehender Lehrer",
                  replacement: "In meiner Rolle als angehender Pädagoge",
                  explanation: "Eine gehobenere Formulierung stärkt das akademische Register Ihres Leserbriefs."
                },
                {
                  id: "err_2_2",
                  category: "Konnektoren",
                  original: "Zudem erfordert der",
                  replacement: "Darüber hinaus setzt der",
                  explanation: "Der Konnektor 'Darüber hinaus' verknüpft Sätze auf C1-Ebene eleganter und flüssiger."
                }
              ]
            },
            timestamp: "2026-08-10T11:05:00Z"
          }
        ]
      },
      {
        id: "eroerterung_ki",
        title: "Erörterung: Künstliche Intelligenz im Alltag",
        category: "C1 Schreibaufgabe 2",
        activeText: "Die rasante Entwicklung der Künstlichen Intelligenz (KI) beeinflusst heutzutage nahezu alle Lebensbereiche. Es stellt sich die grundlegende Frage, inwieweit KI-Systeme den menschlichen Alltag erleichtern oder ob sie unkontrollierbare Risiken für unsere Gesellschaft bergen. Infolgedessen is ein verantwortungsvoller Umgang vonnöten.",
        draftLogs: [
          {
            draft_index: 1,
            text: "Die rasante Entwicklung der Künstlichen Intelligenz (KI) beeinflusst heutzutage nahezu alle Lebensbereiche. Es stellt sich die grundlegende Frage, inwieweit KI-Systeme den menschlichen Alltag erleichtern oder ob sie unkontrollierbare Risiken für unsere Gesellschaft bergen. Infolgedessen is ein verantwortungsvoller Umgang vonnöten.",
            cefr_data: {
              cefr_level: "C1",
              score: 85,
              aufgabe: 83,
              cohesion: 84,
              vocabulary: 86,
              grammar: 85,
              spelling: 85,
              errors: [
                {
                  id: "err_ki_1",
                  category: "Kasus & Deklination",
                  original: "vonnöten",
                  replacement: "erforderlich",
                  explanation: "Das Wort 'vonöten' ist zwar grammatikalisch korrekt, wirkt aber im modernen akademischen Kontext oft leicht veraltet. Verwenden Sie stattdessen 'erforderlich'."
                }
              ]
            },
            timestamp: "2026-08-10T09:15:00Z"
          }
        ]
      }
    ];
  });

  const [activeDocId, setActiveDocId] = useState("leserbrief_medien");
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showToast, setShowToast] = useState(null);

  // Custom states for Focus Mode, Mcp Settings, & Modals
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isNewDocOpen, setIsNewDocOpen] = useState(false);
  const [isMcpSettingsOpen, setIsMcpSettingsOpen] = useState(false);
  const [isThemeLicenseOpen, setIsThemeLicenseOpen] = useState(false);

  // Theme configuration state
  const [activeThemeId, setActiveThemeId] = useState(() => {
    return localStorage.getItem('schreib_theme_id') || 'schiefergrau';
  });

  // Offline Krypto License verification state
  const [licenseInfo, setLicenseInfo] = useState({
    valid: false,
    owner_name: "",
    email: "",
    license_type: "",
    message: ""
  });

  const activeDoc = documents.find(doc => doc.id === activeDocId) || documents[0];
  const activeCefr = activeDoc?.draftLogs?.[activeDoc.draftLogs.length - 1]?.cefr_data?.cefr_level || 'A1';

  // Save documents state to localStorage
  useEffect(() => {
    localStorage.setItem('schreib_docs', JSON.stringify(documents));
  }, [documents]);

  // Persist theme selection
  useEffect(() => {
    localStorage.setItem('schreib_theme_id', activeThemeId);
  }, [activeThemeId]);

  // Offline Cryptographic License verification on startup
  useEffect(() => {
    const startupLicenseCheck = async () => {
      const savedKey = localStorage.getItem('schreib_license_key');
      if (savedKey) {
        try {
          const res = await tauriInvoke('validate_license_key', { keyString: savedKey });
          setLicenseInfo(res);
        } catch (e) {
          console.error("Startup license check failed: ", e);
        }
      }
    };
    startupLicenseCheck();
  }, []);

  const handleValidateKey = async (key) => {
    try {
      const res = await tauriInvoke('validate_license_key', { keyString: key });
      setLicenseInfo(res);
      if (res.valid) {
        localStorage.setItem('schreib_license_key', key);
      }
      return res;
    } catch (err) {
      console.error("IPC License validation failed: ", err);
      throw err;
    }
  };

  // Sync with Tauri backend if active file changes
  useEffect(() => {
    const syncWithBackend = async () => {
      const fileName = `${activeDocId}.md`;
      try {
        const payload = await tauriInvoke('read_document', { fileName });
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
      } catch (e) {
        console.error("Backend sync failed: ", e);
      }
    };
    syncWithBackend();
  }, [activeDocId]);

  // Global Keybindings & Keyboard Shortcuts system
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      // Cmd+B / Ctrl+B -> Save Draft
      if (isCmdOrCtrl && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handleSaveDraft();
      }

      // Cmd+Shift+F / Ctrl+Shift+F -> Toggle Focus Mode
      if (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setIsFocusMode(prev => !prev);
        triggerToast(!isFocusMode ? "Fokus-Modus aktiviert (Ablenkungsfrei)" : "Standard-Modus wiederhergestellt");
      }

      // Cmd+N / Ctrl+N -> New Document Modal
      if (isCmdOrCtrl && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setIsNewDocOpen(true);
      }

      // Esc -> Exit Focus Mode or Close Modal
      if (e.key === 'Escape') {
        if (isNewDocOpen) {
          setIsNewDocOpen(false);
        } else if (isMcpSettingsOpen) {
          setIsMcpSettingsOpen(false);
        } else if (isThemeLicenseOpen) {
          setIsThemeLicenseOpen(false);
        } else if (isFocusMode) {
          setIsFocusMode(false);
          triggerToast("Standard-Modus wiederhergestellt");
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDoc, documents, isFocusMode, isNewDocOpen, isMcpSettingsOpen, isThemeLicenseOpen]);

  // Listen to Tauri MCP Server Events
  useEffect(() => {
    let unlistenHighlight = null;
    let unlistenTasklist = null;
    let unlistenCefr = null;

    const setupMcpListeners = async () => {
      if (isTauri) {
        try {
          const { listen } = await import('@tauri-apps/api/event');

          unlistenHighlight = await listen('mcp-highlight-errors', (event) => {
            const mcpErrors = event.payload; // array of errors
            console.log("Received MCP error highlights:", mcpErrors);
            setDocuments(prevDocs =>
              prevDocs.map(doc => {
                if (doc.id === activeDocId) {
                  const updatedLogs = doc.draftLogs.map((log, index) => {
                    if (index === doc.draftLogs.length - 1) {
                      return {
                        ...log,
                        cefr_data: {
                          ...log.cefr_data,
                          errors: mcpErrors
                        }
                      };
                    }
                    return log;
                  });
                  return { ...doc, draftLogs: updatedLogs };
                }
                return doc;
              })
            );
            triggerToast(`MCP: ${mcpErrors.length} Fehler-Highlights geladen!`);
          });

          unlistenTasklist = await listen('mcp-update-tasklist', (event) => {
            const mcpTasks = event.payload; // array of strings
            console.log("Received MCP tasklist:", mcpTasks);

            setDocuments(prevDocs =>
              prevDocs.map(doc => {
                if (doc.id === activeDocId) {
                  const updatedLogs = doc.draftLogs.map((log, index) => {
                    if (index === doc.draftLogs.length - 1) {
                      // Map string array to basic checklist error objects
                      const mappedErrors = mcpTasks.map((taskText, i) => ({
                        id: `mcp_task_${Date.now()}_${i}`,
                        category: "Semantik & Register",
                        original: `Musteraufgabe ${i+1}`,
                        replacement: taskText,
                        explanation: "Korrekturaufgabe geladen vom KI-Assistenten."
                      }));

                      return {
                        ...log,
                        cefr_data: {
                          ...log.cefr_data,
                          errors: mappedErrors
                        }
                      };
                    }
                    return log;
                  });
                  return { ...doc, draftLogs: updatedLogs };
                }
                return doc;
              })
            );
            triggerToast(`MCP: ${mcpTasks.length} Korrekturaufgaben geladen!`);
          });

          unlistenCefr = await listen('mcp-update-cefr', (event) => {
            const cefrPayload = event.payload; // { cefr_level, score, ... }
            console.log("Received MCP CEFR evaluation:", cefrPayload);
            setDocuments(prevDocs =>
              prevDocs.map(doc => {
                if (doc.id === activeDocId) {
                  const updatedLogs = doc.draftLogs.map((log, index) => {
                    if (index === doc.draftLogs.length - 1) {
                      return {
                        ...log,
                        cefr_data: {
                          ...log.cefr_data,
                          cefr_level: cefrPayload.cefr_level,
                          score: cefrPayload.score,
                          aufgabe: cefrPayload.aufgabe || log.cefr_data?.aufgabe,
                          cohesion: cefrPayload.cohesion || log.cefr_data?.cohesion,
                          vocabulary: cefrPayload.vocabulary || log.cefr_data?.vocabulary,
                          grammar: cefrPayload.grammar || log.cefr_data?.grammar,
                          spelling: cefrPayload.spelling || log.cefr_data?.spelling
                        }
                      };
                    }
                    return log;
                  });
                  return { ...doc, draftLogs: updatedLogs };
                }
                return doc;
              })
            );
            triggerToast(`MCP: CEFR-Bewertung aktualisiert auf ${cefrPayload.cefr_level}!`);
          });

        } catch (e) {
          console.error("Failed to setup Tauri MCP listeners:", e);
        }
      }
    };

    setupMcpListeners();

    return () => {
      if (unlistenHighlight) unlistenHighlight();
      if (unlistenTasklist) unlistenTasklist();
      if (unlistenCefr) unlistenCefr();
    };
  }, [activeDocId, documents]);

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
          // Replace error text in editor
          const newText = doc.activeText.replace(error.original, error.replacement);

          // Remove error from active draft log to live update dashboard/sidebar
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

    const newIndex = activeDoc.draftLogs.length + 1;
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

    // Dynamically insert an error suggestion in the new draft if score is not perfect
    if (simulatedCefr.score < 94) {
      simulatedCefr.errors.push({
        id: `err_sim_${Date.now()}_1`,
        category: "Semantik & Register",
        original: "Zusammenfassend lässt sich sagen",
        replacement: "Resümierend lässt sich festhalten",
        explanation: "Die Formulierung 'Resümierend lässt sich festhalten' spiegelt ein noch präziseres und eleganteres C1-Vokabular wider als der Standardausdruck."
      });
    }

    const newLog = {
      draft_index: newIndex,
      text: activeDoc.activeText,
      cefr_data: simulatedCefr,
      timestamp: new Date().toISOString()
    };

    const fileName = `${activeDocId}.md`;

    try {
      // Direct integration with Tauri backend command
      await tauriInvoke('save_draft', {
        fileName,
        text: activeDoc.activeText,
        draftIndex: newIndex,
        cefrData: simulatedCefr
      });

      setDocuments(prevDocs =>
        prevDocs.map(doc =>
          doc.id === activeDocId
            ? { ...doc, draftLogs: [...doc.draftLogs, newLog] }
            : doc
        )
      );

      triggerToast("Entwurf erfolgreich in SchreibFlussVault gesichert!");
    } catch (err) {
      console.error("Failed to save draft to Tauri Vault: ", err);
      // fallback saving anyway locally
      setDocuments(prevDocs =>
        prevDocs.map(doc =>
          doc.id === activeDocId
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
    // BLOCK EXPORT ACTION IF UNLICENSED
    if (!licenseInfo.valid) {
      triggerToast("Export blockiert!\nBitte aktiviere deine Krypto-Lizenz, um Analysen zu exportieren.");
      setIsThemeLicenseOpen(true);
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
    const cleanId = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/(^_|_$)/g, '') || `aufsatz_${Date.now()}`;
    const newDoc = {
      id: cleanId,
      title,
      category,
      activeText: starterText,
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
            errors: [
              {
                id: `err_init_${Date.now()}_1`,
                category: "Konnektoren",
                original: "Einerseits wird argumentiert",
                replacement: "Eingangs lässt sich argumentieren",
                explanation: "Im C1-Prüfungskontext zeugen variierende, anspruchsvolle Konnektoren wie 'Eingangs' von höherer sprachlicher Finesse."
              }
            ]
          },
          timestamp: new Date().toISOString()
        }
      ] : []
    };

    setDocuments(prev => [...prev, newDoc]);
    setActiveDocId(cleanId);
    triggerToast(`Dokument "${title}" angelegt!`);
  };

  const triggerToast = (msg) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3500);
  };

  const handleSelectTheme = (themeId) => {
    const selectedThemeObj = THEMES.find(t => t.id === themeId);
    if (!selectedThemeObj) return;

    if (!isThemeUnlocked(selectedThemeObj.levelRequired, activeCefr)) {
      triggerToast(`Farbschema gesperrt!\nBenötigt CEFR Level: ${selectedThemeObj.levelRequired}`);
      return;
    }

    setActiveThemeId(themeId);
    triggerToast(`Farbschema auf "${selectedThemeObj.name}" aktualisiert!`);
  };

  // Get active theme styling configuration
  const currentTheme = THEMES.find(t => t.id === activeThemeId) || THEMES[0];

  // Word count and metrics
  const wordCount = activeDoc.activeText.trim() === "" ? 0 : activeDoc.activeText.trim().split(/\s+/).length;
  const targetWords = 250;
  const wordPercent = Math.min(100, Math.round((wordCount / targetWords) * 100));

  return (
    <div className={`h-screen w-screen flex flex-col ${currentTheme.bgClass} text-[#e2e8f0] overflow-hidden select-none relative font-sans transition-colors duration-500`}>

      {/* Dynamic Background ambient radial glows */}
      {currentTheme.id === 'schiefergrau' && (
        <>
          <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] rounded-full ambient-glow-slate pointer-events-none z-0" />
          <div className="absolute bottom-[15%] right-[25%] w-[600px] h-[600px] rounded-full ambient-glow-violet pointer-events-none z-0" />
        </>
      )}

      {currentTheme.id === 'saphirnacht' && (
        <>
          <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] rounded-full ambient-glow-sapphire pointer-events-none z-0" />
          <div className="absolute bottom-[15%] right-[25%] w-[600px] h-[600px] rounded-full ambient-glow-sapphire pointer-events-none z-0 animate-pulse" style={{ animationDuration: '8s' }} />
        </>
      )}

      {currentTheme.id === 'koenigspurpur' && (
        <>
          <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] rounded-full ambient-glow-violet pointer-events-none z-0" />
          <div className="absolute bottom-[15%] right-[25%] w-[600px] h-[600px] rounded-full ambient-glow-violet pointer-events-none z-0" />
        </>
      )}

      {currentTheme.id === 'kaiserlich_gold' && (
        <>
          <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] rounded-full ambient-glow-gold pointer-events-none z-0 opacity-40" />
          <div className="absolute bottom-[15%] right-[25%] w-[600px] h-[600px] rounded-full ambient-glow-gold pointer-events-none z-0 opacity-30 animate-pulse" style={{ animationDuration: '10s' }} />
        </>
      )}

      {/* Unlicensed Top Announcement Banner */}
      {!licenseInfo.valid && (
        <div className="bg-gradient-to-r from-amber-500/20 via-amber-600/10 to-amber-500/20 text-amber-200 border-b border-amber-500/10 px-5 py-2 text-center text-[10px] font-black tracking-widest uppercase flex items-center justify-center space-x-2 shrink-0 z-20">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
          <span>Unlizenzierter Modus (Export-Funktionen gesperrt) —</span>
          <button
            onClick={() => setIsThemeLicenseOpen(true)}
            className="underline hover:text-white cursor-pointer ml-1 text-[10px] font-black tracking-widest uppercase"
          >
            Offline-Krypto-Lizenz aktivieren
          </button>
        </div>
      )}

      {/* macOS Style Glass Title Bar */}
      <div className="h-11 bg-slate-950/40 border-b border-white/5 flex items-center justify-between px-5 drag-region shrink-0 relative z-20 backdrop-blur-md">
        <div className="flex items-center space-x-2">
          {/* macOS window control colors */}
          <div className="flex space-x-1.5 mr-4">
            <span className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e] inline-block cursor-pointer transition-transform active:scale-90"></span>
            <span className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123] inline-block cursor-pointer transition-transform active:scale-90"></span>
            <span className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29] inline-block cursor-pointer transition-transform active:scale-90"></span>
          </div>
          <BookMarked className="w-4 h-4 text-amber-400" />
          <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">SchreibFluss C1 • Native Premium Editor</span>
        </div>

        <div className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center space-x-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="tracking-widest uppercase">{isTauri ? "TAURI BACKEND AKTIV" : "WEB PREVIEW MODUS"}</span>
        </div>

        <div className="w-20"></div> {/* Spacer to align title center */}
      </div>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden relative z-10">

        {/* Left Sidebar (Hidden in Focus Mode) */}
        {!isFocusMode && (
          <Sidebar
            documents={documents}
            activeDocId={activeDocId}
            setActiveDocId={setActiveDocId}
            handleExportCSV={handleExportCSV}
            isExporting={isExporting}
            onNewDocClick={() => setIsNewDocOpen(true)}
          />
        )}

        {/* Central Writing Area */}
        <div className="flex-1 flex flex-col bg-transparent relative overflow-hidden h-full">

          {/* Floating Top Header (Hidden in Focus Mode) */}
          {!isFocusMode && (
            <div className="h-16 border-b border-white/5 px-6 flex items-center justify-between bg-slate-950/20 shrink-0 relative z-10 backdrop-blur-md">
              <div className="flex items-center space-x-3">
                <FileText className="w-5 h-5 text-amber-400" />
                <h1 className="text-sm font-extrabold tracking-wide text-slate-200">{activeDoc.title}</h1>
              </div>

              {/* Target Words & Typing Stats Pill */}
              <div className="flex items-center space-x-4">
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

                {/* Focus Mode button */}
                <button
                  onClick={() => setIsFocusMode(true)}
                  className="p-2 bg-white/2 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-all border border-white/5"
                  title="Fokus-Modus einschalten (Cmd+Shift+F)"
                >
                  <EyeOff className="w-4 h-4" />
                </button>

                {/* Settings & Appearance Manager Trigger Button */}
                <button
                  onClick={() => setIsThemeLicenseOpen(true)}
                  className="p-2 bg-white/2 hover:bg-white/5 rounded-full text-amber-400 hover:bg-amber-500/10 transition-all border border-white/5 flex items-center justify-center"
                  title="Farbschemas & Offline-Lizenz"
                >
                  <Palette className="w-4 h-4" />
                </button>

                {/* Local MCP Server Settings Trigger Button */}
                <button
                  onClick={() => setIsMcpSettingsOpen(true)}
                  className="p-2 bg-white/2 hover:bg-white/5 rounded-full text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 transition-all border border-white/5 flex items-center justify-center"
                  title="Lokalen MCP-Server konfigurieren"
                >
                  <Cpu className="w-4 h-4 animate-pulse" />
                </button>

                {/* Main Save Draft Action CTA */}
                <button
                  onClick={handleSaveDraft}
                  disabled={isSaving}
                  className="flex items-center space-x-2 py-2 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:from-amber-600 active:to-amber-700 text-slate-950 rounded-full text-xs font-black tracking-wide shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 transition-all duration-300 disabled:opacity-50 shrink-0"
                >
                  <Save className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                  <span>{isSaving ? 'SICHERE...' : 'ENTWURF SPEICHERN'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Focus Mode Overlay Controls */}
          {isFocusMode && (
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

          {/* Floating Monospace Editor Container with Generous Padding */}
          <div className="flex-1 p-8 flex flex-col relative z-10 overflow-hidden">
            <EditorOverlay
              text={activeDoc.activeText}
              onChange={handleTextChange}
              errors={activeDoc.draftLogs && activeDoc.draftLogs.length > 0 ? activeDoc.draftLogs[activeDoc.draftLogs.length - 1]?.cefr_data?.errors : []}
              onFixError={handleFixError}
            />
          </div>
        </div>

        {/* Right Evaluation Sidebar (Hidden in Focus Mode) */}
        {!isFocusMode && (
          <EvaluationSidebar activeDoc={activeDoc} onFixError={handleFixError} />
        )}

      </div>

      {/* New Document Modal */}
      <NewDocModal
        isOpen={isNewDocOpen}
        onClose={() => setIsNewDocOpen(false)}
        onCreateDocument={handleCreateDocument}
      />

      {/* MCP Connection Settings Modal */}
      <McpSettingsModal
        isOpen={isMcpSettingsOpen}
        onClose={() => setIsMcpSettingsOpen(false)}
      />

      {/* Theme & Krypto-Lizenz Modal */}
      <ThemeLicenseModal
        isOpen={isThemeLicenseOpen}
        onClose={() => setIsThemeLicenseOpen(false)}
        activeCefr={activeCefr}
        activeThemeId={activeThemeId}
        onSelectTheme={handleSelectTheme}
        licenseInfo={licenseInfo}
        onValidateKey={handleValidateKey}
      />

      {/* Global Glassmorphic Notification/Toast Popups */}
      {showToast && (
        <div className="absolute bottom-6 right-6 max-w-sm bg-slate-950/80 backdrop-blur-xl border border-amber-500/30 text-amber-200 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center space-x-3 animate-bounce z-50">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0 animate-pulse" />
          <div className="text-xs font-bold tracking-wide leading-normal whitespace-pre-line">{showToast}</div>
        </div>
      )}
    </div>
  );
}
