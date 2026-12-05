import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Shield, Stethoscope, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import PatientDashboard from './PatientDashboard.jsx';
import DoctorDashboard from './DoctorDashboard.jsx';
import AdminDashboard from './AdminDashboard.jsx';

const ROLE_LABELS = {
  patient: { label: 'Patient Account', icon: User, accent: 'text-emerald-300' },
  doctor: { label: 'Attending Physician', icon: Stethoscope, accent: 'text-cyan-300' },
  admin: { label: 'Hospital Admin', icon: Shield, accent: 'text-amber-300' },
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const roleMeta = ROLE_LABELS[user.role] || ROLE_LABELS.patient;
  const RoleIcon = roleMeta.icon;

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-slate-800 bg-slate-950 p-6">
        <div>
          <Link
            to="/"
            className="text-lg font-bold tracking-tight text-slate-50 block"
          >
            PulseCare HMS
          </Link>

          <div className="mt-8 border-t border-slate-800 pt-6">
            <div className={`flex items-center gap-2 text-xs font-semibold ${roleMeta.accent}`}>
              <RoleIcon className="h-4 w-4" aria-hidden="true" />
              <span>{roleMeta.label}</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-100 truncate">
              {user.name}
            </p>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>

          <nav className="mt-8 space-y-2">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-cyan-300 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Specialist Directory</span>
            </Link>
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg border border-slate-800 px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-300 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Mobile Compact Header (<=15% viewport height) */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3 lg:hidden">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/"
            className="text-base font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0"
          >
            PulseCare HMS
          </Link>
          <span className={`text-xs font-medium truncate ${roleMeta.accent}`}>
            · {roleMeta.label}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/"
            className="rounded-lg border border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 whitespace-nowrap"
          >
            Directory
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-800 px-2.5 py-1.5 text-xs font-medium text-rose-300 whitespace-nowrap cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {user.role === 'admin' ? (
            <AdminDashboard user={user} />
          ) : user.role === 'doctor' ? (
            <DoctorDashboard user={user} />
          ) : (
            <PatientDashboard user={user} />
          )}
        </div>
      </main>
    </div>
  );
}
