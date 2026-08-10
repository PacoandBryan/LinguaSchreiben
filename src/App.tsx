import React, { useState } from 'react';
import {
  Smile,
  Brain,
  Droplet,
  Flame,
  Plus,
  Check,
  Home,
  Calendar,
  BarChart2,
  User,
  Compass,
  Heart,
  TrendingUp,
  Activity,
  Zap,
  BookOpen,
  ChevronLeft,
  Save,
  Download,
  Award,
  Sparkles,
  BookMarked,
  Layers,
  FileText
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

interface Exercise {
  id: string;
  title: string;
  category: string;
  time: string;
  status: 'done' | 'pending';
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  activeText: string;
  draftLogs: DraftLog[];
}

export default function App() {
  const [exercises, setExercises] = useState<Exercise[]>([
    {
      id: 'leserbrief',
      title: 'Leserbrief: Digitale Medien',
      category: 'C1 Schreibaufgabe 1',
      time: '8:00 AM • Done',
      status: 'done',
      icon: <FileText className="w-5 h-5" />,
      iconBg: 'bg-[#ffd9c2]',
      iconColor: 'text-[#a4593a]',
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
      id: 'eroerterung',
      title: 'Erörterung: Künstliche Intelligenz',
      category: 'C1 Schreibaufgabe 2',
      time: '10:30 AM • Done',
      status: 'done',
      icon: <Brain className="w-5 h-5" />,
      iconBg: 'bg-[#c9e4f6]',
      iconColor: 'text-[#3a6a8a]',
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
    },
    {
      id: 'wortschatz',
      title: 'Grammatik & Konnektoren',
      category: 'C1 Wortschatzübung',
      time: 'Tägliches Ziel • Pending',
      status: 'pending',
      icon: <BookOpen className="w-5 h-5" />,
      iconBg: 'bg-[#ffe9b0]',
      iconColor: 'text-[#8a6d1f]',
      activeText: "Während einige Experten argumentieren, dass die Globalisierung lokale Kulturen untergräbt, betonen andere die Chancen des interkulturellen Austauschs. Um differenzierte Argumente im C1-Niveau zu formulieren, empfiehlt es sich, Konnektoren wie 'demzufolge', 'nichtsdestotrotz' und 'obschon' einzusetzen.",
      draftLogs: []
    },
    {
      id: 'freigabe',
      title: 'Stellungnahme: Homeoffice',
      category: 'C1 Freies Schreiben',
      time: '6:30 PM • 30 Min.',
      status: 'pending',
      icon: <Compass className="w-5 h-5" />,
      iconBg: 'bg-[#bfe3c6]',
      iconColor: 'text-[#3f6b48]',
      activeText: "Die Flexibilität des Homeoffices hat im letzten Jahrzehnt drastisch an Bedeutung gewonnen. Arbeitnehmer schätzen den Wegfall des täglichen Arbeitswegs, während Arbeitgeber oft eine gesteigerte Produktivität verzeichnen. Dennoch birgt diese Arbeitsform Risiken der sozialen Isolation und der verschwimmenden Grenzen zwischen Berufs- und Privatleben.",
      draftLogs: []
    }
  ]);

  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  const selectedExercise = exercises.find(ex => ex.id === selectedExerciseId);

  const handleToggleStatus = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering details modal/drawer
    setExercises(prev =>
      prev.map(ex =>
        ex.id === id
          ? { ...ex, status: ex.status === 'done' ? 'pending' : 'done' }
          : ex
      )
    );
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!selectedExerciseId) return;
    setExercises(prev =>
      prev.map(ex =>
        ex.id === selectedExerciseId ? { ...ex, activeText: e.target.value } : ex
      )
    );
  };

  const handleSaveDraft = () => {
    if (!selectedExerciseId || !selectedExercise) return;
    setIsSaving(true);

    // Simulate save draft
    setTimeout(() => {
      setIsSaving(false);

      const newIndex = selectedExercise.draftLogs.length + 1;
      const simulatedCefr = {
        cefr_level: "C1",
        score: Math.min(95, 84 + Math.floor(Math.random() * 10)),
        cohesion: Math.min(95, 82 + Math.floor(Math.random() * 12)),
        vocabulary: Math.min(95, 85 + Math.floor(Math.random() * 10)),
        grammar: Math.min(95, 80 + Math.floor(Math.random() * 15)),
        spelling: Math.min(95, 88 + Math.floor(Math.random() * 8))
      };

      const newLog: DraftLog = {
        draft_index: newIndex,
        text: selectedExercise.activeText,
        cefr_data: simulatedCefr,
        timestamp: new Date().toISOString()
      };

      setExercises(prev =>
        prev.map(ex =>
          ex.id === selectedExerciseId
            ? { ...ex, draftLogs: [...ex.draftLogs, newLog], status: 'done', time: 'Just now • Done' }
            : ex
        )
      );

      triggerToast("Entwurf erfolgreich im C1-Schreibtresor gespeichert!");
    }, 800);
  };

  const handleExportCSV = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      triggerToast("Verlauf als analytics_history.csv in ~/Documents/SchreibFlussVault/ exportiert!");
    }, 1000);
  };

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const doneCount = exercises.filter(ex => ex.status === 'done').length;
  const totalCount = exercises.length;
  const progressPercent = totalCount > 0 ? (doneCount / totalCount) * 100 : 0;

  const currentMetrics = selectedExercise?.draftLogs[selectedExercise.draftLogs.length - 1]?.cefr_data || {
    cefr_level: "C1 (Est.)",
    score: 85,
    cohesion: 84,
    vocabulary: 86,
    grammar: 82,
    spelling: 88
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#e0e4ec] p-4 py-8">
      {/* 390px Phone Shell Frame */}
      <div className="w-[390px] bg-[#eef0f5] rounded-[48px] overflow-hidden flex flex-col relative border-[8px] border-slate-100 shadow-2xl">

        {/* iOS Status Bar */}
        <div className="h-11 px-6 flex items-center justify-between text-[#3a3f4a] shrink-0">
          <span className="text-xs font-extrabold tracking-tight font-sans">9:41</span>
          <div className="flex items-center space-x-1.5">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M2 17h2v4H2zm4-4h2v8H6zm4-4h2v12h-2zm4-4h2v16h-2zm4-4h2v20h-2z" />
            </svg>
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12 21a2 2 0 1 1-2-2 2 2 0 0 1 2 2zm10-10a13.9 13.9 0 0 0-20 0l1.4 1.4a12 12 0 0 1 17.2 0z" />
            </svg>
            <div className="w-5 h-2.5 border border-current rounded-sm p-0.5 flex items-center">
              <div className="h-full w-3.5 bg-current rounded-2xs"></div>
            </div>
          </div>
        </div>

        {/* Scrollable Container (Active Home Page) */}
        {!selectedExerciseId ? (
          <div className="flex-1 overflow-y-auto px-5 pb-6 space-y-5">

            {/* Header */}
            <div className="flex items-center justify-between pt-2">
              <div className="space-y-0.5">
                <span className="text-[10px] font-extrabold tracking-widest text-[#8a90a0] uppercase block">
                  DIENSTAG • 9. JULI
                </span>
                <h1 className="text-2xl font-extrabold text-[#3a3f4a] tracking-tight">
                  Guten Morgen, Mara
                </h1>
              </div>

              {/* Puffy Avatar */}
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-[#f6f7fb] flex items-center justify-center clay-card transition-transform duration-300 hover:scale-105 cursor-pointer">
                  <div className="w-10 h-10 rounded-full bg-[#ffd9c2] flex items-center justify-center font-extrabold text-[#a4593a] text-sm">
                    M
                  </div>
                </div>
                <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-[#ffd9c2] border-2 border-[#eef0f5] flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#a4593a] animate-pulse"></span>
                </span>
              </div>
            </div>

            {/* Sage Green Progress Hero Card */}
            <div className="clay-card-sage rounded-[34px] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black tracking-widest text-[#3f6b48] uppercase">
                  C1 SCHREIBAUFGABEN
                </span>
                <div className="flex items-center space-x-1 py-1 px-2.5 rounded-full bg-[#f6f7fb]/60 text-[#3f6b48] text-[10px] font-extrabold uppercase border border-[#bfe3c6]/40 shadow-sm">
                  <Flame className="w-3.5 h-3.5 fill-[#a4593a] text-[#a4593a]" />
                  <span>12 TAGE SERIE</span>
                </div>
              </div>

              <div className="space-y-1">
                <h2 className="text-3xl font-extrabold text-[#2d5236] tracking-tight">
                  {doneCount} von {totalCount} erledigt
                </h2>
                <p className="text-xs text-[#3f6b48] font-medium leading-relaxed">
                  Du bist auf einer fantastischen Schreibserie. Weiter so!
                </p>
              </div>

              {/* Puffy Progress Track */}
              <div className="space-y-2">
                <div className="w-full h-4 rounded-full bg-[#a2d4ac] p-0.5 inner-shadow">
                  <div
                    className="h-full bg-gradient-to-r from-[#3f6b48] to-[#4fa35c] rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-[#3f6b48]">
                  <span>Beginn</span>
                  <span>{Math.round(progressPercent)}% abgeschlossen</span>
                </div>
              </div>
            </div>

            {/* Two-Column Stat Tiles */}
            <div className="grid grid-cols-2 gap-4">
              {/* Sky Tile */}
              <div className="clay-card rounded-[26px] p-4 flex flex-col justify-between h-[124px]">
                <div className="w-10 h-10 rounded-[18px] bg-[#c9e4f6] flex items-center justify-center shadow-inner">
                  <Brain className="w-5 h-5 text-[#3a6a8a]" />
                </div>
                <div className="mt-2 space-y-0.5">
                  <span className="text-xl font-extrabold text-[#3a3f4a] tracking-tight block">18 Min.</span>
                  <span className="text-[10px] font-semibold text-[#8a90a0] block uppercase tracking-wider">Fokus Schreiben</span>
                </div>
              </div>

              {/* Butter Tile */}
              <div className="clay-card rounded-[26px] p-4 flex flex-col justify-between h-[124px]">
                <div className="w-10 h-10 rounded-[18px] bg-[#ffe9b0] flex items-center justify-center shadow-inner">
                  <Droplet className="w-5 h-5 text-[#8a6d1f]" />
                </div>
                <div className="mt-2 space-y-0.5">
                  <span className="text-xl font-extrabold text-[#3a3f4a] tracking-tight block">C1 Ziel</span>
                  <span className="text-[10px] font-semibold text-[#8a90a0] block uppercase tracking-wider">Aufsatz-Niveau</span>
                </div>
              </div>
            </div>

            {/* Today's Habits / C1 Exercises List */}
            <div className="space-y-3">
              <h3 className="text-lg font-extrabold text-[#3a3f4a] tracking-tight">
                Heutige Schreibaufgaben
              </h3>

              {/* Exercise Rows */}
              <div className="space-y-3">
                {exercises.map((ex) => {
                  const isDone = ex.status === 'done';
                  return (
                    <div
                      key={ex.id}
                      onClick={() => setSelectedExerciseId(ex.id)}
                      className="clay-card rounded-[26px] p-4 flex items-center justify-between transition-all duration-300 hover:scale-[1.01] cursor-pointer"
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-11 h-11 rounded-[20px] ${ex.iconBg} ${ex.iconColor} flex items-center justify-center shadow-sm`}>
                          {ex.icon}
                        </div>

                        <div className="space-y-0.5">
                          <span className="text-sm font-extrabold text-[#3a3f4a] block">{ex.title}</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] text-[#8a90a0] font-semibold uppercase tracking-wider">{ex.category}</span>
                            <span className="text-[10px] text-[#8a90a0]">•</span>
                            <span className="text-[10px] text-[#8a90a0] font-medium">{ex.time}</span>
                          </div>
                        </div>
                      </div>

                      {/* Toggle Button */}
                      <button
                        onClick={(e) => handleToggleStatus(ex.id, e)}
                        className="focus:outline-none"
                      >
                        {isDone ? (
                          <div className="w-8 h-8 rounded-full flex items-center justify-center clay-card-sage transition-all duration-200">
                            <Check className="w-4 h-4 text-white stroke-[3.5]" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#eef0f5] border-2 border-[#b8bdc9] shadow-inner transition-all duration-200 hover:border-[#8a90a0]">
                            <div className="w-3.5 h-3.5 rounded-full bg-transparent"></div>
                          </div>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom floating navigation tab bar with FAB */}
            <div className="pt-2">
              <div className="clay-card rounded-[26px] h-16 px-4 flex items-center justify-between relative">
                {/* Home active */}
                <div className="flex-1 flex justify-center">
                  <button className="w-10 h-10 rounded-[18px] bg-[#bfe3c6] text-[#3f6b48] flex items-center justify-center shadow-sm">
                    <Home className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </div>

                {/* Exercises list */}
                <div className="flex-1 flex justify-center">
                  <button className="text-[#8a90a0] hover:text-[#3a3f4a] transition-all">
                    <Calendar className="w-5 h-5" />
                  </button>
                </div>

                {/* FAB peach button with custom trigger */}
                <div className="flex-1 flex justify-center -translate-y-4 z-10">
                  <button
                    onClick={handleExportCSV}
                    className="w-12 h-12 rounded-full clay-card-peach flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-lg"
                    title="Exportiere Analysen"
                  >
                    <Download className="w-5 h-5 text-[#a4593a] stroke-[3]" />
                  </button>
                </div>

                {/* Stats */}
                <div className="flex-1 flex justify-center">
                  <button className="text-[#8a90a0] hover:text-[#3a3f4a] transition-all">
                    <BarChart2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Profile */}
                <div className="flex-1 flex justify-center">
                  <button className="text-[#8a90a0] hover:text-[#3a3f4a] transition-all">
                    <User className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        ) : (
          /* Detailed C1 Essay Editor & Feedback Panel */
          <div className="flex-1 flex flex-col bg-[#eef0f5] overflow-hidden">

            {/* Editor Header */}
            <div className="h-14 border-b border-[#e1e4ec] px-4 flex items-center justify-between bg-[#f6f7fb]/80 shrink-0">
              <button
                onClick={() => setSelectedExerciseId(null)}
                className="flex items-center space-x-1 py-1.5 px-3 rounded-full bg-[#f6f7fb] text-[#3a3f4a] text-xs font-bold clay-btn"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Zurück</span>
              </button>

              <span className="text-xs font-black tracking-wide text-[#3a3f4a] truncate max-w-[150px]">
                {selectedExercise.title}
              </span>

              <button
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="flex items-center space-x-1 py-1.5 px-3 bg-[#bfe3c6] text-[#3f6b48] rounded-full text-xs font-extrabold clay-btn hover:bg-[#aed9b6]"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Sichert...' : 'Sichern'}</span>
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">

              {/* Text Area Card */}
              <div className="clay-card rounded-[26px] p-4 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-extrabold text-[#8a90a0] tracking-wider uppercase">
                  <span>C1 ENTWURF (MARKDOWN FORMAT)</span>
                  <span>{selectedExercise.activeText.length} Zeichen</span>
                </div>
                <textarea
                  value={selectedExercise.activeText}
                  onChange={handleTextChange}
                  className="w-full h-44 bg-transparent outline-none border-none text-[#3a3f4a] text-xs leading-relaxed font-sans placeholder:text-[#8a90a0]/60 resize-none font-medium"
                  placeholder="Geben Sie hier Ihren deutschen C1 Entwurf ein..."
                />
              </div>

              {/* CEFR Level Feedback Card */}
              <div className="clay-card-sage rounded-[34px] p-5 space-y-4">
                <div className="flex items-center space-x-2">
                  <Award className="w-4 h-4 text-[#3f6b48]" />
                  <span className="text-[10px] font-black tracking-widest text-[#3f6b48] uppercase">
                    CEFR KORREKTUR ANALYSE
                  </span>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 rounded-full bg-[#f6f7fb] flex flex-col items-center justify-center shadow-md">
                    <span className="text-[9px] text-[#3f6b48] font-bold leading-none">GRAD</span>
                    <span className="text-lg font-black text-[#2d5236] leading-none mt-1">{currentMetrics.cefr_level}</span>
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-[#3f6b48] font-bold flex items-center justify-between">
                      <span>Gesamtbewertung</span>
                      <span>{currentMetrics.score}%</span>
                    </div>
                    <div className="w-full bg-[#a2d4ac] rounded-full h-1.5 mt-1.5 overflow-hidden">
                      <div
                        className="bg-[#3f6b48] h-full rounded-full transition-all duration-500"
                        style={{ width: `${currentMetrics.score}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Submetrics list */}
                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-[#3f6b48]/10">
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-[#3f6b48]/80 flex justify-between font-bold">
                      <span>Kohärenz</span>
                      <span>{currentMetrics.cohesion}%</span>
                    </div>
                    <div className="w-full bg-[#a2d4ac] h-1 rounded-full overflow-hidden">
                      <div className="bg-[#3f6b48] h-full" style={{ width: `${currentMetrics.cohesion}%` }}></div>
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-[#3f6b48]/80 flex justify-between font-bold">
                      <span>Wortschatz</span>
                      <span>{currentMetrics.vocabulary}%</span>
                    </div>
                    <div className="w-full bg-[#a2d4ac] h-1 rounded-full overflow-hidden">
                      <div className="bg-[#3f6b48] h-full" style={{ width: `${currentMetrics.vocabulary}%` }}></div>
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-[#3f6b48]/80 flex justify-between font-bold">
                      <span>Grammatik</span>
                      <span>{currentMetrics.grammar}%</span>
                    </div>
                    <div className="w-full bg-[#a2d4ac] h-1 rounded-full overflow-hidden">
                      <div className="bg-[#3f6b48] h-full" style={{ width: `${currentMetrics.grammar}%` }}></div>
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-[#3f6b48]/80 flex justify-between font-bold">
                      <span>Orthographie</span>
                      <span>{currentMetrics.spelling}%</span>
                    </div>
                    <div className="w-full bg-[#a2d4ac] h-1 rounded-full overflow-hidden">
                      <div className="bg-[#3f6b48] h-full" style={{ width: `${currentMetrics.spelling}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Draft Logs list */}
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold text-[#8a90a0] tracking-wider uppercase block">
                  VERLAUF DER ENTWÜRFE
                </span>

                {selectedExercise.draftLogs.length === 0 ? (
                  <div className="p-4 text-center rounded-[22px] bg-[#f6f7fb]/60 text-xs text-[#8a90a0] border border-dashed border-[#b8bdc9] font-medium">
                    Noch keine Entwürfe gesichert.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                    {selectedExercise.draftLogs.map((log) => (
                      <div key={log.draft_index} className="p-3 bg-[#f6f7fb] border border-[#e1e4ec] rounded-[22px] space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-[#3a3f4a]">Entwurf #{log.draft_index}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded font-black bg-[#bfe3c6] text-[#3f6b48]">
                            {log.cefr_data.cefr_level}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#8a90a0] line-clamp-1 italic">
                          "{log.text}"
                        </p>
                        <div className="flex justify-between text-[9px] text-[#8a90a0] pt-1 border-t border-[#eef0f5]">
                          <span>{new Date(log.timestamp).toLocaleDateString('de-DE')}</span>
                          <span className="font-bold">Score: {log.cefr_data.score}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

      </div>

      {/* Global Toast Notification */}
      {showToast && (
        <div className="absolute bottom-6 right-6 max-w-sm bg-[#3a3f4a] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 z-50 animate-bounce border border-slate-700">
          <Sparkles className="w-5 h-5 text-[#ffd9c2] shrink-0" />
          <div className="text-xs font-semibold leading-normal">{showToast}</div>
        </div>
      )}
    </div>
  );
}
