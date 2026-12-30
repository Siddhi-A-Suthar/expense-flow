import { card } from '../common/ui';

export default function SummaryCard({ title, value, icon: Icon, tone = 'text-primary', badgeBg = 'bg-primary/10', note, progress }) {
  return (
    <div className={`${card} group hover:-translate-y-0.5 hover:border-primary/30`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{title}</p>
          <p className="mt-1.5 truncate font-mono-num text-2xl font-bold tracking-tight">{value}</p>
          {note && <p className="mt-1 text-xs text-muted">{note}</p>}
        </div>
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-2xl ${badgeBg} ${tone} transition-transform duration-200 group-hover:scale-110`}
        >
          <Icon size={20} />
        </span>
      </div>
      {typeof progress === 'number' && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-bg">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>
      )}
    </div>
  );
}
