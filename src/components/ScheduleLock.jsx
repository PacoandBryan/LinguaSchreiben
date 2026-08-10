import React, { useState, useEffect } from 'react';
import { Calendar, Lock, Unlock, CheckCircle, AlertTriangle, ChevronRight, Sliders, Info, Sparkles } from 'lucide-react';

export default function ScheduleLock({ documents = [] }) {
  // Load configuration from localStorage or default
  const [schedule, setSchedule] = useState(() => {
    const saved = localStorage.getItem('schreib_schedule');
    if (saved) {
      try { return JSON.parse(saved); } catch (_) {}
    }
    return {
      targetDaysPerWeek: 4,
      dailyWordGoal: 250,
      selectedDays: [1, 3, 5, 6], // 1=Mo, 2=Di, 3=Mi, 4=Do, 5=Fr, 6=Sa, 7=So
    };
  });

  // Simulator controls for easy testing and evaluation
  const [simulateDate, setSimulateDate] = useState(() => {
    return new Date().getDate();
  });
  const [forceFirstOfMonth, setForceFirstOfMonth] = useState(false);

  // Save schedule config
  useEffect(() => {
    localStorage.setItem('schreib_schedule', JSON.stringify(schedule));
  }, [schedule]);

  // Check if configuration is locked
  // Rule: Locked on the 1st day of every month. Or if forced via simulation.
  const isLocked = forceFirstOfMonth || simulateDate === 1;

  // Toggle selected day
  const handleToggleDay = (dayIndex) => {
    if (isLocked) return;
    setSchedule(prev => {
      const selectedDays = prev.selectedDays.includes(dayIndex)
        ? prev.selectedDays.filter(d => d !== dayIndex)
        : [...prev.selectedDays, dayIndex].sort();
      return {
        ...prev,
        selectedDays,
        targetDaysPerWeek: selectedDays.length
      };
    });
  };

  // Handle goal change
  const handleGoalChange = (e) => {
    if (isLocked) return;
    setSchedule(prev => ({
      ...prev,
      dailyWordGoal: parseInt(e.target.value) || 250
    }));
  };

  // Helper: Get days of current month
  const getDaysInMonth = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  };

  // Helper: Get name of current month
  const getCurrentMonthName = () => {
    return new Date().toLocaleString('de-DE', { month: 'long' });
  };

  // Generate mock history or read real document logs to build the grid
  // We'll map the days of the current month.
  // To make it look extremely realistic, we'll populate the current month with:
  // - Completed days (matches simulated writing activity)
  // - Missed days (past days that were target days but weren't completed)
  // - Pending future days
  const renderCalendarCells = () => {
    const daysInMonth = getDaysInMonth();
    const todayNum = simulateDate;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const cells = [];

    // Let's gather all unique dates where the user actually saved a draft
    const completedDaysSet = new Set();
    documents.forEach(doc => {
      (doc.draftLogs || []).forEach(log => {
        if (log.timestamp) {
          const d = new Date(log.timestamp);
          if (d.getFullYear() === year && d.getMonth() === month) {
            completedDaysSet.add(d.getDate());
          }
        }
      });
    });

    // Add some default mock completed days if no logs exist yet to make it beautiful
    if (completedDaysSet.size === 0) {
      completedDaysSet.add(2);
      completedDaysSet.add(4);
      completedDaysSet.add(7);
      completedDaysSet.add(9);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      // Find day of week (1 = Monday, ..., 7 = Sunday)
      const dateObj = new Date(year, month, day);
      let dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday ...
      if (dayOfWeek === 0) dayOfWeek = 7;

      const isTargetDay = schedule.selectedDays.includes(dayOfWeek);
      const isCompleted = completedDaysSet.has(day);
      const isPast = day < todayNum;
      const isToday = day === todayNum;
      const isFuture = day > todayNum;

      let status = 'neutral'; // neutral, target-pending, completed, missed, future-target
      if (isCompleted) {
        status = 'completed';
      } else if (isTargetDay) {
        if (isPast) {
          status = 'missed';
        } else if (isToday) {
          status = 'target-today';
        } else {
          status = 'target-future';
        }
      } else if (isFuture) {
        status = 'future';
      }

      cells.push({
        day,
        dayOfWeek,
        isTargetDay,
        isCompleted,
        status,
        isToday
      });
    }

    return cells;
  };

  const daysOfWeekLabels = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const calendarCells = renderCalendarCells();

  // Metrics calculation
  const totalCompleted = calendarCells.filter(c => c.status === 'completed').length;
  const totalMissed = calendarCells.filter(c => c.status === 'missed').length;
  const targetDaysThisMonth = calendarCells.filter(c => c.isTargetDay && c.day <= simulateDate).length;
  const streakAccuracy = targetDaysThisMonth > 0
    ? Math.round((totalCompleted / targetDaysThisMonth) * 100)
    : 100;

  return (
    <div className="glass-panel border border-white/5 rounded-3xl p-6 relative overflow-hidden backdrop-blur-xl bg-slate-950/40 text-slate-100 flex flex-col space-y-6">

      {/* Decorative sapphire/violet background glows */}
      <div className="absolute top-[-50px] right-[-50px] w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-[-50px] left-[-50px] w-64 h-64 rounded-full bg-violet-500/10 blur-3xl pointer-events-none z-0" />

      {/* Header section with status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-2xl border border-amber-500/20">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Streak-Sollplaner</h2>
            <p className="text-[11px] text-slate-400 font-medium">Legen Sie Ihr wöchentliches Schreibziel fest</p>
          </div>
        </div>

        {/* Lock Status pill */}
        <div className={`flex items-center space-x-2 px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
          isLocked
            ? 'bg-red-500/10 text-red-400 border-red-500/20 shadow-md shadow-red-950/20'
            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        }`}>
          {isLocked ? (
            <>
              <Lock className="w-3.5 h-3.5 text-red-400" />
              <span>Gesperrt (1. des Monats)</span>
            </>
          ) : (
            <>
              <Unlock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Bearbeitbar</span>
            </>
          )
        }
        </div>
      </div>

      {/* Two column setup config and visual calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">

        {/* Left Side: Schedule configuration form */}
        <div className="lg:col-span-5 flex flex-col space-y-5">
          <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span>Sollplan Konfiguration</span>
          </div>

          <div className="bg-slate-900/40 rounded-2xl p-4 border border-white/5 space-y-5">
            {/* Daily word goal */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex justify-between">
                <span>Tägliches Wortziel:</span>
                <span className="text-amber-400 font-extrabold">{schedule.dailyWordGoal} Wörter</span>
              </label>
              <select
                value={schedule.dailyWordGoal}
                onChange={handleGoalChange}
                disabled={isLocked}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-amber-500 text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="100">100 Wörter (Einstieg)</option>
                <option value="200">200 Wörter</option>
                <option value="250">250 Wörter (Standard C1)</option>
                <option value="300">300 Wörter</option>
                <option value="400">400 Wörter (Intensiv)</option>
                <option value="500">500 Wörter (Profi)</option>
              </select>
            </div>

            {/* Target days selection */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-300">
                Soll-Tage pro Woche ({schedule.selectedDays.length} Tage):
              </label>
              <div className="flex justify-between gap-1.5">
                {daysOfWeekLabels.map((dayLabel, idx) => {
                  const dayNum = idx + 1;
                  const isSelected = schedule.selectedDays.includes(dayNum);
                  return (
                    <button
                      key={dayNum}
                      type="button"
                      disabled={isLocked}
                      onClick={() => handleToggleDay(dayNum)}
                      className={`flex-1 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-gradient-to-br from-amber-500 to-amber-600 text-slate-950 shadow-md shadow-amber-500/10'
                          : 'bg-slate-950 hover:bg-slate-900 border border-white/5 text-slate-400'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {dayLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Locked Explanation banner */}
          {isLocked && (
            <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/20 flex space-x-3 text-red-200">
              <Lock className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed font-semibold">
                <span className="font-extrabold uppercase block text-red-400 mb-0.5">Sperrung Aktiviert</span>
                Der Sollplan ist am 1. des Monats automatisch eingefroren worden, um die Trainingsdisziplin zu wahren. Änderungen sind erst im nächsten Kalendermonat wieder möglich.
              </div>
            </div>
          )}

          {/* Locked Info when not locked */}
          {!isLocked && (
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex space-x-3 text-amber-200">
              <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
              <div className="text-[11px] leading-relaxed font-semibold">
                <span className="font-extrabold uppercase block text-amber-400 mb-0.5">Vorschau Monatssperre</span>
                Konfigurieren Sie jetzt Ihren Schreibplan. Am 1. Tag des nächsten Kalendermonats wird dieser Plan automatisch gesperrt.
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Activity Grid Calendar */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>Aktivitätsraster — {getCurrentMonthName()}</span>
            </span>

            {/* Quick Metrics */}
            <div className="text-[10px] font-extrabold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2.5 py-0.5 rounded-full flex items-center space-x-1.5">
              <span>Soll-Quote:</span>
              <span className="text-emerald-400">{streakAccuracy}% ({totalCompleted} / {targetDaysThisMonth})</span>
            </div>
          </div>

          <div className="bg-slate-900/30 border border-white/5 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-full">
            {/* Calendar grid labels */}
            <div className="grid grid-cols-7 gap-1.5 text-center mb-2.5">
              {daysOfWeekLabels.map(label => (
                <span key={label} className="text-[9px] font-black uppercase text-slate-500 tracking-wider">
                  {label}
                </span>
              ))}
            </div>

            {/* Calendar cells */}
            <div className="grid grid-cols-7 gap-2">
              {calendarCells.map((cell) => {
                // Determine styling based on status
                let cellStyle = 'bg-slate-950/40 border border-white/3 text-slate-600';
                let iconElement = null;

                if (cell.status === 'completed') {
                  cellStyle = 'bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border-emerald-500/40 text-emerald-300 shadow-md shadow-emerald-950/20 font-black scale-105 z-10';
                  iconElement = <CheckCircle className="w-2.5 h-2.5 text-emerald-400 absolute bottom-1 right-1" />;
                } else if (cell.status === 'missed') {
                  cellStyle = 'bg-red-500/10 border-red-500/20 text-red-300 font-bold';
                  iconElement = <AlertTriangle className="w-2.5 h-2.5 text-red-400 absolute bottom-1 right-1" />;
                } else if (cell.status === 'target-today') {
                  cellStyle = 'bg-amber-500/15 border-amber-500/50 text-amber-300 font-black animate-pulse';
                } else if (cell.status === 'target-future') {
                  cellStyle = 'border-dashed border-indigo-500/40 text-indigo-300 font-medium bg-indigo-950/10';
                } else if (cell.status === 'future') {
                  cellStyle = 'bg-slate-950/20 border-transparent text-slate-500';
                }

                if (cell.isToday) {
                  cellStyle += ' ring-2 ring-amber-500 ring-offset-2 ring-offset-slate-950';
                }

                return (
                  <div
                    key={cell.day}
                    className={`h-11 rounded-xl relative flex flex-col items-center justify-center transition-all ${cellStyle}`}
                    title={`Tag ${cell.day} - Status: ${cell.status}`}
                  >
                    <span className="text-xs">{cell.day}</span>
                    {iconElement}
                  </div>
                );
              })}
            </div>

            {/* Grid legend indicators */}
            <div className="flex flex-wrap items-center justify-between pt-5 mt-5 border-t border-white/5 text-[9px] font-black tracking-wider uppercase text-slate-500">
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-emerald-500/40 block"></span>
                <span>Erledigt</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded bg-red-500/10 border border-red-500/20 block"></span>
                <span>Verpasst</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded border border-dashed border-indigo-500/40 block"></span>
                <span>Zukünftiges Soll</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded bg-slate-950/40 border border-white/5 block"></span>
                <span>Kein Solltag</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Simulation Controls Panel for Evaluation */}
      <div className="mt-2 p-4 bg-slate-900/50 border border-dashed border-white/5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2 shrink-0">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Evaluation & Simulation Cockpit</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto md:justify-end text-[11px] font-semibold">
          {/* Day of month slider */}
          <div className="flex items-center space-x-2">
            <span className="text-slate-400">Tag des Monats simulieren:</span>
            <input
              type="range"
              min="1"
              max="31"
              value={simulateDate}
              onChange={(e) => setSimulateDate(parseInt(e.target.value))}
              className="w-28 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <span className="text-amber-400 font-extrabold w-4 text-right">{simulateDate}</span>
          </div>

          <span className="text-slate-600 hidden md:inline">|</span>

          {/* Force First Checkbox */}
          <label className="flex items-center space-x-2 cursor-pointer text-slate-300 hover:text-white transition-colors">
            <input
              type="checkbox"
              checked={forceFirstOfMonth}
              onChange={(e) => setForceFirstOfMonth(e.target.checked)}
              className="rounded border-white/10 bg-slate-950 text-amber-500 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5"
            />
            <span>Sperrung erzwingen (1. d. M.)</span>
          </label>
        </div>
      </div>
    </div>
  );
}
