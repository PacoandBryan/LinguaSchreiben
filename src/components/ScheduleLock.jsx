import React, { useState, useEffect } from 'react';
import { Lock, Unlock, Calendar, Flame, CheckCircle2, AlertCircle, Edit2, Save } from 'lucide-react';

export default function ScheduleLock() {
  // Load or set default schedule configuration
  const [schedule, setSchedule] = useState(() => {
    const saved = localStorage.getItem('schreib_schedule');
    if (saved) {
      try { return JSON.parse(saved); } catch (_) {}
    }
    return {
      daysPerWeek: 4,
      dailyWordGoal: 300,
      targetDays: [1, 3, 5, 6], // Monday (1), Wednesday (3), Friday (5), Saturday (6)
    };
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Check if it's the 1st day of the month (Mandatory monthly lock)
  useEffect(() => {
    const today = new Date();
    setCurrentDate(today);
    // Mandatory monthly locking: locked on the 1st day of every month
    if (today.getDate() === 1) {
      setIsLocked(true);
      setIsEditing(false);
    } else {
      setIsLocked(false);
    }
  }, []);

  // Save to localStorage
  const handleSave = () => {
    localStorage.setItem('schreib_schedule', JSON.stringify(schedule));
    setIsEditing(false);
  };

  const toggleTargetDay = (dayIndex) => {
    if (isLocked || !isEditing) return;
    setSchedule(prev => {
      const exists = prev.targetDays.includes(dayIndex);
      const newDays = exists
        ? prev.targetDays.filter(d => d !== dayIndex)
        : [...prev.targetDays, dayIndex].sort();
      return { ...prev, targetDays: newDays, daysPerWeek: newDays.length };
    });
  };

  // Generate calendar days for the current month
  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth(); // 0-indexed

    // Days in current month
    const totalDays = new Date(year, month + 1, 0).getDate();
    // First day of month (0 = Sunday, 1 = Monday, etc.)
    let firstDayIndex = new Date(year, month, 1).getDay();
    // Adjust so 0 is Monday, 6 is Sunday
    firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

    const days = [];

    // Add empty slots for offset
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ type: 'empty', dayNum: null });
    }

    // Mock completion status for streak visualizations:
    // Some target days are completed, some are missed, etc.
    for (let day = 1; day <= totalDays; day++) {
      const dateObj = new Date(year, month, day);
      let dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday, etc.
      dayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek; // 1-7 (Mon-Sun)

      const isTargetDay = schedule.targetDays.includes(dayOfWeek - 1);

      let status = 'none'; // none, target, completed, missed
      if (isTargetDay) {
        // Mocking some historic data (past days)
        if (day < currentDate.getDate()) {
          status = day % 3 === 0 ? 'missed' : 'completed';
        } else if (day === currentDate.getDate()) {
          status = 'target'; // today's target
        } else {
          status = 'target'; // future target
        }
      } else {
        if (day < currentDate.getDate() && day % 5 === 0) {
          status = 'completed'; // completed extra writing session
        }
      }

      days.push({
        type: 'day',
        dayNum: day,
        status,
        isToday: day === currentDate.getDate()
      });
    }

    return days;
  };

  const calendarDays = getCalendarDays();
  const dayLabels = ['MO', 'DI', 'MI', 'DO', 'FR', 'SA', 'SO'];

  // Calculate streak
  const streakCount = 8; // Mock active continuous writing streak

  const monthNames = [
    "Januar", "Februar", "März", "April", "Mai", "Juni",
    "Juli", "August", "September", "Oktober", "November", "Dezember"
  ];

  return (
    <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 backdrop-blur-md relative overflow-hidden flex flex-col space-y-4">
      {/* Title & Locking Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-black uppercase tracking-wider text-slate-200">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()} Schreibplan
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {isLocked ? (
            <span className="flex items-center space-x-1.5 text-[9px] font-extrabold text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
              <Lock className="w-3 h-3" />
              <span>Gesperrt (Monatsanfang)</span>
            </span>
          ) : (
            <span className="flex items-center space-x-1.5 text-[9px] font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
              <Unlock className="w-3 h-3" />
              <span>Veränderbar</span>
            </span>
          )}
        </div>
      </div>

      {/* Schedule Configuration Inputs */}
      <div className="grid grid-cols-2 gap-3 bg-slate-950/25 p-3 rounded-xl border border-white/5">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Tage pro Woche</label>
          <div className="text-sm font-black text-slate-200">{schedule.daysPerWeek} Tage</div>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Wortziel pro Tag</label>
          {isEditing && !isLocked ? (
            <input
              type="number"
              value={schedule.dailyWordGoal}
              onChange={(e) => setSchedule(prev => ({ ...prev, dailyWordGoal: parseInt(e.target.value) || 250 }))}
              className="bg-slate-900/80 border border-white/10 rounded px-2 py-0.5 text-xs text-amber-300 font-bold outline-none focus:border-amber-500 w-full"
            />
          ) : (
            <div className="text-sm font-black text-amber-400">{schedule.dailyWordGoal} Wörter</div>
          )}
        </div>
      </div>

      {/* Target Weekdays Picker */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Soll-Schreibtage</span>
        <div className="flex justify-between">
          {dayLabels.map((label, idx) => {
            const isTarget = schedule.targetDays.includes(idx);
            return (
              <button
                key={label}
                disabled={isLocked || !isEditing}
                onClick={() => toggleTargetDay(idx)}
                className={`w-8 h-8 rounded-full text-[10px] font-black transition-all flex items-center justify-center border ${
                  isTarget
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.25)]'
                    : 'bg-slate-950/20 text-slate-500 border-white/5 hover:border-white/10'
                } disabled:cursor-not-allowed`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Monthly Interactive Calendar Grid */}
      <div className="space-y-2">
        <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-black text-slate-500 uppercase tracking-widest">
          {dayLabels.map(d => <div key={d}>{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((cell, idx) => {
            if (cell.type === 'empty') {
              return <div key={`empty-${idx}`} className="aspect-square"></div>;
            }

            let cellClass = 'bg-slate-950/10 border-white/5 text-slate-600';
            let dotColor = null;

            if (cell.status === 'completed') {
              cellClass = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-black shadow-[0_0_6px_rgba(16,185,129,0.15)]';
              dotColor = 'bg-emerald-400';
            } else if (cell.status === 'missed') {
              cellClass = 'bg-red-500/10 border-red-500/20 text-red-400 font-bold';
              dotColor = 'bg-red-500';
            } else if (cell.status === 'target') {
              cellClass = 'bg-amber-500/5 border-amber-500/15 text-slate-300 font-semibold';
              dotColor = 'bg-amber-500/60';
            }

            if (cell.isToday) {
              cellClass += ' ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950 font-black scale-105 z-10';
            }

            return (
              <div
                key={`day-${cell.dayNum}`}
                className={`aspect-square rounded-lg border text-[10px] flex flex-col items-center justify-center transition-all relative ${cellClass}`}
                title={cell.isToday ? "Heute" : undefined}
              >
                <span>{cell.dayNum}</span>
                {dotColor && (
                  <span className={`w-1 h-1 rounded-full absolute bottom-1 ${dotColor}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Streak Dashboard Footing */}
      <div className="flex items-center justify-between bg-slate-950/20 p-2.5 rounded-xl border border-white/5">
        <div className="flex items-center space-x-2">
          <Flame className="w-5 h-5 text-amber-500 animate-pulse" />
          <div>
            <div className="text-xs font-black text-amber-400">{streakCount} Tage</div>
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Aktuelle Streak-Serie</div>
          </div>
        </div>

        {/* Save / Edit Control Trigger */}
        {!isLocked && (
          <div>
            {isEditing ? (
              <button
                onClick={handleSave}
                className="py-1 px-3 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-400 font-black text-[10px] uppercase rounded-lg transition-all flex items-center space-x-1"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Sichern</span>
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="py-1 px-3 bg-white/2 hover:bg-white/5 border border-white/5 text-slate-300 font-black text-[10px] uppercase rounded-lg transition-all flex items-center space-x-1"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Ändern</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
