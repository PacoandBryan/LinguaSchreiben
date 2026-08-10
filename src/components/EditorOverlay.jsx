import React, { useRef, useEffect, useState } from 'react';
import { AlertCircle, Check, ArrowRight } from 'lucide-react';

export default function EditorOverlay({ text, onChange, errors = [], onFixError }) {
  const textareaRef = useRef(null);
  const backdropRef = useRef(null);

  // Sync scroll positions from textarea to backdrop
  const handleScroll = () => {
    if (textareaRef.current && backdropRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  // Keep scroll in sync even on window resize or text changes
  useEffect(() => {
    handleScroll();
  }, [text]);

  // Color mapping based on error category
  const getCategoryStyles = (category) => {
    switch (category) {
      case 'Wortstellung':
        return {
          bg: 'bg-amber-500/15 border-b-2 border-amber-500 hover:bg-amber-500/25',
          text: 'text-amber-300',
          border: 'border-amber-500/30',
          glow: 'shadow-[0_0_10px_rgba(245,158,11,0.35)]',
          badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30'
        };
      case 'Kasus & Deklination':
        return {
          bg: 'bg-red-500/15 border-b-2 border-red-500 hover:bg-red-500/25',
          text: 'text-red-300',
          border: 'border-red-500/30',
          glow: 'shadow-[0_0_10px_rgba(239,68,68,0.35)]',
          badge: 'bg-red-500/10 text-red-300 border-red-500/30'
        };
      case 'Semantik & Register':
        return {
          bg: 'bg-blue-500/15 border-b-2 border-blue-500 hover:bg-blue-500/25',
          text: 'text-blue-300',
          border: 'border-blue-500/30',
          glow: 'shadow-[0_0_10px_rgba(59,130,246,0.35)]',
          badge: 'bg-blue-500/10 text-blue-300 border-blue-500/30'
        };
      case 'Konnektoren':
        return {
          bg: 'bg-purple-500/15 border-b-2 border-purple-500 hover:bg-purple-500/25',
          text: 'text-purple-300',
          border: 'border-purple-500/30',
          glow: 'shadow-[0_0_10px_rgba(139,92,246,0.35)]',
          badge: 'bg-purple-500/10 text-purple-300 border-purple-500/30'
        };
      default:
        return {
          bg: 'bg-slate-500/15 border-b-2 border-slate-400 hover:bg-slate-500/25',
          text: 'text-slate-300',
          border: 'border-slate-500/30',
          glow: 'shadow-none',
          badge: 'bg-slate-500/10 text-slate-300 border-slate-500/30'
        };
    }
  };

  // Segmenting the text to render inline highlights dynamically
  const getHighlightSegments = () => {
    if (!errors || errors.length === 0 || !text) {
      return [{ text, isHighlight: false }];
    }

    const matches = [];

    errors.forEach((err) => {
      if (!err.original) return;

      let idx = text.indexOf(err.original);
      while (idx !== -1) {
        matches.push({
          start: idx,
          end: idx + err.original.length,
          error: err
        });
        // Avoid infinite loop if original text is empty
        if (err.original.length === 0) break;
        idx = text.indexOf(err.original, idx + 1);
      }
    });

    // Sort matches: start index ascending, then length descending
    matches.sort((a, b) => {
      if (a.start !== b.start) return a.start - b.start;
      return (b.end - b.start) - (a.end - a.start);
    });

    // Remove overlapping matches
    const activeMatches = [];
    let lastEnd = 0;
    for (const match of matches) {
      if (match.start >= lastEnd) {
        activeMatches.push(match);
        lastEnd = match.end;
      }
    }

    // Splice text into segmented parts
    const segments = [];
    let currentIndex = 0;
    for (const match of activeMatches) {
      if (match.start > currentIndex) {
        segments.push({
          text: text.slice(currentIndex, match.start),
          isHighlight: false
        });
      }
      segments.push({
        text: text.slice(match.start, match.end),
        isHighlight: true,
        error: match.error
      });
      currentIndex = match.end;
    }
    if (currentIndex < text.length) {
      segments.push({
        text: text.slice(currentIndex),
        isHighlight: false
      });
    }

    return segments;
  };

  const segments = getHighlightSegments();

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden h-full">
      {/* Scrollable container holding both layers in absolute coordinate lock */}
      <div className="flex-1 relative overflow-hidden rounded-2xl bg-slate-950/20 border border-white/5 p-6 flex flex-col">

        {/* Editor Metadata Header */}
        <div className="h-6 flex items-center justify-between border-b border-white/5 pb-3 mb-4 shrink-0 relative z-10">
          <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">Premium Markdown Texteditor</span>
          <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">{text.length} ZEICHEN</span>
        </div>

        {/* Both layers wrapper */}
        <div className="flex-1 relative overflow-hidden">

          {/* Layer 1 (Foreground): Interactive Textarea with transparent font colors, but regular cursor, background, etc. */}
          {/* Wait, the standard way is: the text inside the textarea is visible and opaque, and the highlight layer is BEHIND it. */}
          {/* Let's configure Textarea in front: text is visible, but background is transparent. Backdrop is behind: matching text is transparent, but background/border of spans are visible! */}
          {/* This is the most robust combination. It keeps the cursor, selection, typing, everything perfectly native. */}

          {/* Back Overlay Layer (positioned behind textarea) */}
          <div
            ref={backdropRef}
            className="absolute inset-0 overflow-y-auto whitespace-pre-wrap break-words font-mono text-sm tracking-wide leading-relaxed p-0 pointer-events-none select-none"
            style={{
              lineHeight: '1.75rem',
              color: 'transparent',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
            }}
          >
            {segments.map((seg, i) => {
              if (!seg.isHighlight) {
                return <span key={i}>{seg.text}</span>;
              }

              const style = getCategoryStyles(seg.error.category);
              return (
                <span
                  key={i}
                  className={`inline-block rounded-sm transition-all duration-300 ${style.bg} ${style.glow}`}
                  style={{ color: 'transparent' }}
                >
                  {seg.text}
                </span>
              );
            })}
          </div>

          {/* Layer 2 (Foreground Overlay): Catch hovering events on highlighted ranges! */}
          {/* To catch hover events, we can duplicate the segments layer on TOP of the textarea with pointer-events-none, EXCEPT for the highlight spans which get pointer-events-auto! */}
          {/* The normal text in this layer is transparent, so it doesn't block visibility of anything. */}
          <div
            className="absolute inset-0 overflow-y-auto whitespace-pre-wrap break-words font-mono text-sm tracking-wide leading-relaxed p-0 pointer-events-none z-20"
            style={{
              lineHeight: '1.75rem',
              color: 'transparent',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
            }}
          >
            {segments.map((seg, i) => {
              if (!seg.isHighlight) {
                return <span key={i}>{seg.text}</span>;
              }

              const style = getCategoryStyles(seg.error.category);
              return (
                <span
                  key={i}
                  className="inline-block relative group pointer-events-auto cursor-help border-b-2 border-transparent"
                  style={{ color: 'transparent' }}
                >
                  {/* Invisible text holding the space */}
                  {seg.text}

                  {/* Glassmorphic hovering Tooltip */}
                  <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-80 p-4 rounded-2xl bg-slate-950/95 backdrop-blur-xl border border-white/10 shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300 z-50 flex flex-col space-y-3 text-left font-sans select-none tracking-normal">
                    {/* Header */}
                    <span className="flex items-center justify-between">
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider border ${style.badge}`}>
                        {seg.error.category}
                      </span>
                      <span className="flex items-center space-x-1 text-[10px] text-slate-500 font-bold">
                        <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
                        <span>C1 Korrektur</span>
                      </span>
                    </span>

                    {/* Correction details */}
                    <span className="space-y-1.5 block">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Aktueller Entwurf</span>
                      <span className="text-xs font-semibold text-red-400 line-through bg-red-500/10 px-2 py-1 rounded-md border border-red-500/15 block whitespace-normal leading-normal">
                        "{seg.error.original}"
                      </span>
                    </span>

                    <span className="space-y-1.5 block">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">C1 Vorschlag</span>
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/15 flex items-center justify-between whitespace-normal leading-normal">
                        <span>"{seg.error.replacement}"</span>
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 ml-1.5" />
                      </span>
                    </span>

                    <span className="text-xs text-slate-300 font-medium leading-relaxed block whitespace-normal border-t border-white/5 pt-2">
                      {seg.error.explanation}
                    </span>

                    {/* Fix Button inside tooltip */}
                    {onFixError && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onFixError(seg.error);
                        }}
                        className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:from-amber-600 active:to-amber-700 text-slate-950 rounded-xl text-xs font-black tracking-wide shadow-md transition-all duration-200 cursor-pointer"
                      >
                        <span>Vorschlag anwenden</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-950 stroke-[2.5]" />
                      </button>
                    )}
                  </span>
                </span>
              );
            })}
          </div>

          {/* Actual Textarea (In between back overlay and front pointer-events helper) */}
          <textarea
            ref={textareaRef}
            value={text}
            onChange={onChange}
            onScroll={handleScroll}
            placeholder="Schreiben Sie Ihren C1 Aufsatz hier..."
            className="absolute inset-0 bg-transparent text-sm leading-relaxed text-slate-200 outline-none resize-none overflow-y-auto placeholder:text-slate-600 font-mono tracking-wide focus:ring-0 p-0 border-none select-text z-10"
            style={{
              lineHeight: '1.75rem',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
            }}
          />

        </div>
      </div>
    </div>
  );
}
