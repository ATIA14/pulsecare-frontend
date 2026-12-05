import { CheckCircle2, Clock, ShieldCheck, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  Pending: {
    icon: Clock,
    textClass: 'text-amber-300',
    bgClass: 'bg-amber-400/10 border-amber-400/25',
    label: 'Pending',
  },
  Confirmed: {
    icon: ShieldCheck,
    textClass: 'text-cyan-300',
    bgClass: 'bg-cyan-400/10 border-cyan-400/25',
    label: 'Confirmed',
  },
  Completed: {
    icon: CheckCircle2,
    textClass: 'text-emerald-300',
    bgClass: 'bg-emerald-400/10 border-emerald-400/25',
    label: 'Completed',
  },
  Cancelled: {
    icon: XCircle,
    textClass: 'text-rose-300',
    bgClass: 'bg-rose-400/10 border-rose-400/25',
    label: 'Cancelled',
  },
};

export default function StatusLabel({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${cfg.bgClass} ${cfg.textClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
