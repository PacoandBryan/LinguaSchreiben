import React, { useState, useEffect } from 'react';
import { Calendar, Lock, Unlock, CheckCircle, AlertTriangle, Sliders, Info, Sparkles } from 'lucide-react';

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

  // Render Calendar Cells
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

    // Default mock completed days if none exist
    if (completedDaysSet.size === 0) {
      completedDaysSet.add(2);
      completedDaysSet.add(4);
      completedDaysSet.add(7);
      completedDaysSet.add(9);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      let dayOfWeek = dateObj.getDay();
      if (dayOfWeek === 0) dayOfWeek = 7;

      const isTargetDay = schedule.selectedDays.includes(dayOfWeek);
      const isCompleted = completedDaysSet.has(day);
      const isPast = day < todayNum;
      const isToday = day === todayNum;

      let status = 'neutral';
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
      } else if (day > todayNum) {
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
    <div className="glass-panel border border-white/5 rounded-3xl p-6 relative overflow-hidden backdrop-blur-xl bg-slate-950/40 text-slate-100 flex flex-col space-y-6 min-h-[580px]">

      {/* Decorative background glows */}
      <div className="absolute top-[-50px] right-[-50px] w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-[-50px] left-[-50px] w-64 h-64 rounded-full bg-violet-500/10 blur-3xl pointer-events-none z-0" />

      {/* Header section with status - balanced state messaging */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-slate-900/60 border border-slate-800 text-amber-400 rounded-2xl shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Streak-Sollplaner</h2>
            <p className="text-[11px] text-slate-400 font-medium">Sollziele und Schreibfrequenz konfigurieren</p>
          </div>
        </div>

        {/* Unified, balanced status pills */}
        <div className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-wider transition-all duration-300 self-start sm:self-auto ${
          isLocked
            ? 'bg-red-950/20 text-red-400 border-red-500/20'
            : 'bg-slate-900/60 text-slate-300 border-slate-800'
        }`}>
          <Lock className={`w-3.5 h-3.5 ${isLocked ? 'text-red-400' : 'text-slate-500'}`} />
          <span>STATUS: {isLocked ? 'GESPERRT' : 'BEARBEITBAR'}</span>
        </div>
      </div>

      {/* Optimized Column Ratios - 4:8 for cleaner visual spacing and room */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10 flex-1">

        {/* Left Side: Configuration Section (col-span-4 for a balanced narrower footprint) */}
        <div className="lg:col-span-4 flex flex-col space-y-5">
          <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <Sliders className="w-3.5 h-3.5 text-amber-500" />
            <span>Sollplaner</span>
          </div>

          <div className="bg-[#05070c]/50 rounded-2xl p-4 border border-white/5 space-y-4">
            {/* Daily word goal */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Tägliches Wortziel:
              </label>
              <select
                value={schedule.dailyWordGoal}
                onChange={handleGoalChange}
                disabled={isLocked}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-amber-500 text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <option value="100">100 Wörter</option>
                <option value="200">200 Wörter</option>
                <option value="250">250 Wörter</option>
                <option value="300">300 Wörter</option>
                <option value="400">400 Wörter</option>
                <option value="500">500 Wörter</option>
              </select>
            </div>

            {/* Target days selection */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Soll-Tage ({schedule.selectedDays.length} Tage):
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {daysOfWeekLabels.map((dayLabel, idx) => {
                  const dayNum = idx + 1;
                  const isSelected = schedule.selectedDays.includes(dayNum);
                  return (
                    <button
                      key={dayNum}
                      type="button"
                      disabled={isLocked}
                      onClick={() => handleToggleDay(dayNum)}
                      className={`h-8 rounded-lg flex items-center justify-center text-[10px] font-bold transition-all border ${
                        isSelected
                          ? 'bg-amber-500/10 text-amber-200 border-amber-500/30'
                          : 'bg-slate-950/40 hover:bg-slate-900/60 border-white/5 text-slate-500 hover:text-slate-300'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {dayLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Warning Boxes redesigned to reduce typographic and cognitive density */}
          {isLocked ? (
            <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/20 flex space-x-3 text-slate-300 text-xs leading-relaxed font-semibold">
              <Lock className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold uppercase text-red-400 tracking-wider block text-[10px] mb-1">
                  Plan eingefroren
                </span>
                Der Plan sperrt sich automatisch am 1. Tag des Monats zur Stärkung Ihrer Schreibdisziplin.
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 flex space-x-3 text-slate-400 text-xs leading-relaxed font-medium">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-black uppercase text-slate-300 tracking-wider block text-[10px] mb-1">
                  Vorschau Monatssperre
                </span>
                Richten Sie Ihr Schreibziel ein. Dieser Plan wird am 1. Tag des Folgemonats automatisch eingefroren.
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Activity Grid Calendar (col-span-8 for maximum breathability) */}
        <div className="lg:col-span-8 flex flex-col space-y-3.5 h-full">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>Aktivitätsraster — {getCurrentMonthName()}</span>
            </span>

            {/* Premium, low-saturation criteria indicator */}
            <div className="text-[9px] font-extrabold bg-slate-900/60 text-indigo-300 border border-slate-800 px-3 py-1 rounded-xl flex items-center space-x-1.5">
              <span>Soll-Quote:</span>
              <span className="text-emerald-400 font-black">{streakAccuracy}% ({totalCompleted}/{targetDaysThisMonth})</span>
            </div>
          </div>

          <div className="bg-[#05070c]/30 border border-white/5 rounded-2xl p-4.5 flex flex-col justify-between h-full min-h-[300px]">
            {/* Week labels */}
            <div className="grid grid-cols-7 gap-2 text-center mb-1.5">
              {daysOfWeekLabels.map(label => (
                <span key={label} className="text-[9px] font-black uppercase text-slate-500 tracking-wider">
                  {label}
                </span>
              ))}
            </div>

            {/* Calendar cell grid */}
            <div className="grid grid-cols-7 gap-2 flex-1">
              {calendarCells.map((cell) => {
                let cellStyle = 'bg-slate-950/40 border border-white/3 text-slate-600';
                let iconElement = null;

                if (cell.status === 'completed') {
                  cellStyle = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300 font-black scale-105 z-10';
                  iconElement = <CheckCircle className="w-2.5 h-2.5 text-emerald-400 absolute bottom-1 right-1" />;
                } else if (cell.status === 'missed') {
                  cellStyle = 'bg-red-500/10 border-red-500/10 text-red-400 font-bold';
                  iconElement = <AlertTriangle className="w-2.5 h-2.5 text-red-400 absolute bottom-1 right-1" />;
                } else if (cell.status === 'target-today') {
                  cellStyle = 'bg-amber-500/10 border-amber-500/30 text-amber-200 font-black animate-pulse';
                } else if (cell.status === 'target-future') {
                  cellStyle = 'border-dashed border-indigo-500/20 text-indigo-400 font-medium bg-indigo-950/5';
                } else if (cell.status === 'future') {
                  cellStyle = 'bg-slate-950/10 border-transparent text-slate-600';
                }

                if (cell.isToday) {
                  cellStyle += ' ring-2 ring-amber-500/40 ring-offset-1 ring-offset-slate-950';
                }

                return (
                  <div
                    key={cell.day}
                    className={`h-10 rounded-xl relative flex flex-col items-center justify-center transition-all ${cellStyle}`}
                    title={`Tag ${cell.day} - Status: ${cell.status}`}
                  >
                    <span className="text-[11px]">{cell.day}</span>
                    {iconElement}
                  </div>
                );
              })}
            </div>

            {/* Low-density, highly readable legend panel */}
            <div className="flex flex-wrap items-center justify-between pt-4 mt-4 border-t border-white/5 text-[9px] font-black tracking-wider uppercase text-slate-500 gap-2">
              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded bg-emerald-500/10 border border-emerald-500/20 block" />
                <span>Erledigt</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded bg-red-500/10 border border-red-500/15 block" />
                <span>Verpasst</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded border border-dashed border-indigo-500/20 block" />
                <span>Soll-Tag</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded bg-slate-950/40 border border-white/5 block" />
                <span>Neutral</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simulator bar - standardized to look clean and fit the system */}
      <div className="p-3 bg-slate-900/30 border border-white/5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-3 relative z-10">
        <div className="flex items-center space-x-1.5 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Planer-Simulator</span>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto md:justify-end text-[10px] font-semibold">
          {/* Slider */}
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-500 text-[9px] uppercase tracking-wider">Tag simulieren:</span>
            <input
              type="range"
              min="1"
              max="31"
              value={simulateDate}
              onChange={(e) => setSimulateDate(parseInt(e.target.value))}
              className="w-20 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <span className="text-amber-400 font-extrabold w-4 text-right">{simulateDate}</span>
          </div>

          <span className="text-slate-700 hidden md:inline">|</span>

          {/* Force First */}
          <label className="flex items-center space-x-2 cursor-pointer text-slate-400 hover:text-white transition-colors text-[9px] uppercase tracking-wider">
            <input
              type="checkbox"
              checked={forceFirstOfMonth}
              onChange={(e) => setForceFirstOfMonth(e.target.checked)}
              className="rounded border-white/10 bg-slate-950 text-amber-500 focus:ring-0 focus:ring-offset-0 w-3 h-3"
            />
            <span>Sperrung erzwingen</span>
          </label>
        </div>
      </div>
    </div>
  );
}
