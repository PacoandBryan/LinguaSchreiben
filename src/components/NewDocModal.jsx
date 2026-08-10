import React, { useState } from 'react';
import { X, Sparkles, FileText, ArrowRight } from 'lucide-react';

const PRESET_PROMPTS = [
  {
    id: "tempolimit",
    title: "Leserbrief: Tempolimit auf Autobahnen",
    category: "C1 Schreibaufgabe 1",
    description: "Schreiben Sie einen Leserbrief an eine Tageszeitung bezüglich der Einführung eines generellen Tempolimits von 130 km/h auf deutschen Autobahnen. Berücksichtigen Sie ökologische, ökonomische und Sicherheitsaspekte.",
    starterText: "Sehr geehrte Redaktion,\n\nich schreibe Ihnen bezüglich des viel diskutierten Themas zur Einführung eines generellen Tempolimits auf deutschen Autobahnen. Als regelmäßiger Autofahrer und umweltbewusster Bürger halte ich diese Debatte für längst überfällig.\n\nEinerseits wird argumentiert, dass ein Tempolimit die Zahl der schweren Verkehrsunfälle drastisch reduzieren könnte. Die kinetische Energie bei hohen Geschwindigkeiten birgt ein immenses Gefahrenpotenzial. Andererseits spielen auch ökologische Aspekte eine entscheidende Rolle. Durch ein Tempolimit ließe sich der Kraftstoffverbrauch und somit der CO2-Ausstoß signifikant senken.\n\nZusammenfassend lässt sich sagen, dass ein Tempolimit nicht nur die Sicherheit erhöht, sondern auch einen unverzichtbaren Beitrag zum Klimaschutz leistet."
  },
  {
    id: "homeoffice",
    title: "Erörterung: Homeoffice im Berufsalltag",
    category: "C1 Schreibaufgabe 2",
    description: "Erörtern Sie die Vor- und Nachteile des Homeoffices sowohl aus der Sicht der Arbeitnehmer als auch der Arbeitgeber. Wägen Sie ab, wie sich diese Arbeitsform auf die Produktivität und Lebensqualität auswirkt.",
    starterText: "Die Arbeitswelt befindet sich in einem tiefgreifenden Wandel, insbesondere durch die Etablierung des Homeoffices. Es stellt sich die grundlegende Frage, inwieweit diese flexible Arbeitsform die Produktivität steigert oder ob sie zu einer sozialen Isolation der Beschäftigten führt.\n\nEin wesentlicher Vorteil für Arbeitnehmer ist die verbesserte Work-Life-Balance. Der Wegfall des täglichen Arbeitswegs spart wertvolle Zeit und reduziert Stress. Aus Sicht der Arbeitgeber können zudem Büroflächen und Betriebskosten reduziert werden.\n\nDemgegenüber stehen jedoch erhebliche Nachteile. Die Grenze zwischen Berufs- und Privatleben verschwimmt zunehmend, was zu einer kognitiven Überlastung führen kann. Zudem fehlt der persönliche Austausch mit Kollegen, der für die Teambindung und kreative Prozesse essenziell ist.\n\nZusammenfassend überwiegen die Vorteile einer hybriden Arbeitslösung, die Flexibilität mit sozialer Interaktion verbindet."
  },
  {
    id: "nachhaltigkeit",
    title: "Stellungnahme: Konsum und Nachhaltigkeit",
    category: "C1 Schreibaufgabe 2",
    description: "Nehmen Sie Stellung zu der Frage, inwiefern der persönliche Konsum einen echten Beitrag zum Umweltschutz leistet oder ob primär politische und wirtschaftliche Regulierungen notwendig sind.",
    starterText: "In unserer heutigen Konsumgesellschaft wird das Thema ökologische Nachhaltigkeit immer lauter diskutiert. Es stellt sich die Frage, inwieweit das Konsumverhalten des Einzelnen tatsächlich zur Schonung der Ressourcen beiträgt oder ob der Schlüssel primär in strengeren politischen Regulierungen liegt.\n\nZweifellos sendet bewusster Konsum ein wichtiges Signal an den Markt. Wenn Verbraucher vermehrt zu ökologischen Produkten greifen, zwingt dies Unternehmen zum Umdenken. Dennoch bleibt der Einfluss des Einzelnen begrenzt, solange umweltschädliche Praktiken subventioniert oder rechtlich zulässig sind.\n\nMeiner Meinung nach ist eine Symbiose aus individuellem Bewusstsein und strengen politischen Rahmenbedingungen vonnöten, um eine echte Nachhaltigkeitswende herbeizuführen."
  }
];

export default function NewDocModal({ isOpen, onClose, onCreateDocument }) {
  if (!isOpen) return null;

  const [mode, setMode] = useState('freestyle'); // 'freestyle' or 'prompt'
  const [title, setTitle] = useState('');
  const [selectedPromptId, setSelectedPromptId] = useState(PRESET_PROMPTS[0].id);

  const handleSubmit = (e) => {
    e.preventDefault();

    let docTitle = title.trim();
    let docCategory = "C1 Freies Schreiben";
    let docText = "";

    if (mode === 'prompt') {
      const prompt = PRESET_PROMPTS.find(p => p.id === selectedPromptId);
      if (prompt) {
        docTitle = docTitle || prompt.title;
        docCategory = prompt.category;
        docText = prompt.starterText;
      }
    } else {
      docTitle = docTitle || "Unbenannter Aufsatz";
    }

    onCreateDocument(docTitle, docCategory, docText);
    setTitle('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="bg-[#0b111e]/90 border border-white/10 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl shadow-amber-500/5 flex flex-col relative">

        {/* Ambient Top Glow */}
        <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between relative z-10 bg-slate-950/20">
          <div className="flex items-center space-x-2.5">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Neues Dokument anlegen</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/5 active:bg-white/10 rounded-full text-slate-400 hover:text-white transition-all"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 relative z-10 flex-1 overflow-y-auto max-h-[75vh]">

          {/* Document Title Input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Aufsatz Titel / Thema</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z.B. Erörterung: Tempolimit"
              className="w-full bg-white/3 border border-white/5 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-500/50 transition-all font-sans font-semibold"
            />
          </div>

          {/* Mode Selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Modus wählen</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('freestyle')}
                className={`p-4 rounded-2xl border text-left flex flex-col space-y-1.5 transition-all ${
                  mode === 'freestyle'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-200 shadow-md'
                    : 'bg-white/2 border-white/5 text-slate-400 hover:bg-white/3'
                }`}
              >
                <FileText className="w-5 h-5 text-amber-400" />
                <span className="font-bold text-xs">Freestyle</span>
                <span className="text-[10px] text-slate-500 leading-normal">Freies Schreiben ohne Vorgaben. Bestens geeignet für eigene C1 Aufsatzthemen.</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('prompt')}
                className={`p-4 rounded-2xl border text-left flex flex-col space-y-1.5 transition-all ${
                  mode === 'prompt'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-200 shadow-md'
                    : 'bg-white/2 border-white/5 text-slate-400 hover:bg-white/3'
                }`}
              >
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span className="font-bold text-xs">KI-Geführter Prompt</span>
                <span className="text-[10px] text-slate-500 leading-normal">Vorbereitete Musteraufgaben mit Leitfragen und vorstrukturiertem Starttext.</span>
              </button>
            </div>
          </div>

          {/* Prompt Choices (If mode is 'prompt') */}
          {mode === 'prompt' && (
            <div className="space-y-2 pt-1 animate-fadeIn">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Musteraufgabe auswählen</label>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {PRESET_PROMPTS.map((prompt) => (
                  <button
                    key={prompt.id}
                    type="button"
                    onClick={() => setSelectedPromptId(prompt.id)}
                    className={`w-full text-left p-3.5 rounded-xl border flex flex-col space-y-1.5 transition-all ${
                      selectedPromptId === prompt.id
                        ? 'bg-amber-500/5 border-amber-500/20 text-amber-200'
                        : 'bg-white/1 border-white/5 text-slate-400 hover:bg-white/2'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-bold text-xs">{prompt.title}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded font-extrabold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                        {prompt.category}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 leading-relaxed italic">{prompt.description}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action CTA Button */}
          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:from-amber-600 active:to-amber-700 text-slate-950 rounded-xl text-xs font-black tracking-wide shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 transition-all duration-300 mt-2"
          >
            <span>DOKUMENT ERSTELLEN</span>
            <ArrowRight className="w-4 h-4 text-slate-950 stroke-[2.5]" />
          </button>

        </form>
      </div>
    </div>
  );
}
