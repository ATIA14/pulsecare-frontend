import { useState } from 'react';

const DEPT_ACCENTS = {
  Cardiology: 'from-cyan-500/20 to-slate-900 text-cyan-300 border-cyan-500/30',
  Neurology: 'from-emerald-500/20 to-slate-900 text-emerald-300 border-emerald-500/30',
  Pediatrics: 'from-amber-500/20 to-slate-900 text-amber-300 border-amber-500/30',
  Orthopedics: 'from-rose-500/20 to-slate-900 text-rose-300 border-rose-500/30',
};

function getInitials(name = '') {
  const parts = name
    .replace(/^Dr\.?\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'MD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function DoctorAvatar({ src, name, department, className = 'h-16 w-16' }) {
  const [failed, setFailed] = useState(false);
  const accent = DEPT_ACCENTS[department] || DEPT_ACCENTS.Cardiology;

  if (!src || failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br font-semibold tracking-tight ${accent} ${className}`}
        aria-label={name}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-xl border border-slate-800 object-cover object-top bg-slate-900 ${className}`}
    />
  );
}
