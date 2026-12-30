import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getMonthGrid, todayISO, monthLabel, pad } from '../../utils/dateUtils';
import { dailyMap } from '../../utils/calculations';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const short = (n) => (n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : n);

export default function Calendar({ mode = 'full', transactions, selectedDate, onSelect, onViewChange, fmt }) {
  const full = mode === 'full';
  const today = todayISO();
  const [view, setView] = useState(() => {
    const d = new Date(`${selectedDate || today}T00:00`);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const daily = dailyMap(transactions);
  const grid = getMonthGrid(view.y, view.m);
  const maxExpense = Math.max(...Object.values(daily).map((d) => d.expense || 0), 1);

  const goTo = (y, m) => {
    const d = new Date(y, m, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
    onViewChange?.(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  };
  const goToday = () => {
    const t = new Date();
    goTo(t.getFullYear(), t.getMonth());
    onSelect(today);
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold">{monthLabel(`${view.y}-${pad(view.m + 1)}`)}</h2>
        <div className="flex items-center gap-1">
          {full && (
            <button
              type="button"
              onClick={goToday}
              className="mr-1 rounded-xl border border-line px-2.5 py-1 text-xs font-semibold cursor-pointer hover:bg-bg transition"
            >
              Today
            </button>
          )}
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => goTo(view.y, view.m - 1)}
            className="rounded-xl p-1.5 hover:bg-bg cursor-pointer transition"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => goTo(view.y, view.m + 1)}
            className="rounded-xl p-1.5 hover:bg-bg cursor-pointer transition"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1 font-medium">
            {full ? d : d[0]}
          </div>
        ))}
        {grid.map((iso, i) => {
          if (!iso) return <div key={`blank-${i}`} />;
          const day = daily[iso];
          const isSel = iso === selectedDate;
          const isToday = iso === today;
          const heat = day?.expense ? Math.min(0.22, (day.expense / maxExpense) * 0.22) : 0;

          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelect(iso)}
              aria-label={iso}
              aria-pressed={isSel}
              style={!isSel && heat > 0 ? { backgroundColor: `rgba(244, 63, 94, ${heat})` } : undefined}
              className={`flex flex-col items-center rounded-xl border text-ink cursor-pointer transition-all duration-150 ${
                full ? 'min-h-16 p-1.5 sm:min-h-20 hover:-translate-y-0.5' : 'min-h-11 p-1'
              } ${
                isSel
                  ? 'border-primary bg-primary/15 ring-2 ring-primary/25 font-semibold'
                  : isToday
                  ? 'border-primary/70'
                  : 'border-transparent hover:bg-bg'
              }`}
            >
              <span className={`text-sm ${isToday ? 'font-bold text-primary' : ''}`}>{+iso.slice(8)}</span>
              {day?.expense > 0 && (
                <span className="font-mono-num text-[10px] leading-tight text-expense">
                  {full ? `-${fmt(day.expense)}` : short(day.expense)}
                </span>
              )}
              {day?.income > 0 && (
                <span className="font-mono-num text-[10px] leading-tight text-income">
                  {full ? `+${fmt(day.income)}` : '•'}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
