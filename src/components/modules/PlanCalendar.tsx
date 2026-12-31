import React, { useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface Props {
  value: string;
  today: string;
  dates: Set<string>;
  onChange: (date: string) => void;
}

const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const pad = (n: number) => String(n).padStart(2, '0');

export function PlanCalendar({value, today, dates, onChange}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [page, setPage] = useState(new Date());
  const year = page.getFullYear();
  const month = page.getMonth();
  const length = new Date(year, month + 1, 0).getDate();
  const first = new Date(year, month, 1).getDay();

  function open() {
    const [,m,y] = (value === 'ALL' ? today : value).split('-').map(Number);
    setPage(new Date(y, m - 1, 1));
    dialog.current?.showModal();
  }

  function choose(date: string) {
    onChange(date);
    dialog.current?.close();
  }

  return <>
    <button type="button" onClick={open} aria-haspopup="dialog" aria-label="Filter plans by date"
      className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-semibold">
      <Calendar size={16} className="text-amber-400"/>
      {value === 'ALL' ? 'All Dates' : value === today ? 'Today (' + today + ')' : value}
      <ChevronDown size={16}/>
    </button>
    <dialog ref={dialog} aria-label="Morning Follow Up calendar"
      className="m-auto w-[calc(100%-1.5rem)] max-w-sm max-h-[90dvh] overflow-auto rounded-2xl bg-slate-900 text-slate-100 shadow-2xl backdrop:bg-black/40"
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <div className="p-3 sm:p-4 space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <strong>Morning Follow Up</strong>
          <button aria-label="Close calendar" className="p-2" onClick={() => dialog.current?.close()}><X size={18}/></button>
        </div>
        <div className="flex items-center justify-between bg-slate-950 rounded-xl">
          <button aria-label="Previous month" className="p-3" onClick={() => setPage(new Date(year,month-1,1))}><ChevronLeft size={17}/></button>
          <strong aria-live="polite">{months[month]} {year}</strong>
          <button aria-label="Next month" className="p-3" onClick={() => setPage(new Date(year,month+1,1))}><ChevronRight size={17}/></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <span key={d} className="text-[11px] font-semibold text-slate-400 pb-1">{d}</span>)}
          {Array.from({length}, (_, i) => {
            const date = [pad(i+1),pad(month+1),year].join('-');
            const hasData = dates.has(date);
            return <button key={date} style={i === 0 ? {gridColumnStart:first+1} : undefined}
              aria-label={date + (hasData ? ', has entries' : '')} aria-pressed={value === date}
              aria-current={date === today ? 'date' : undefined} onClick={() => choose(date)}
              className={'relative h-10 rounded-lg hover:ring-1 hover:ring-amber-500 aria-pressed:ring-2 aria-pressed:ring-amber-500 ' +
                (hasData ? 'bg-amber-500/15 font-bold text-amber-400' : 'text-slate-200')}>
              {i+1}
              {hasData && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full size-1 bg-amber-500"/>}
            </button>;
          })}
        </div>
        <div className="flex gap-2 items-center text-xs text-slate-400">
          <span className="size-2 rounded-full bg-amber-500"/>Dates with entries
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 font-semibold">
          <button className="rounded-xl bg-slate-950 py-3" onClick={() => choose('ALL')}>All Dates</button>
          <button className="rounded-xl bg-amber-500 text-slate-950 py-3" onClick={() => choose(today)}>Today</button>
        </div>
      </div>
    </dialog>
  </>;
}
