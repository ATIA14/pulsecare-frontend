import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSectionLink = (sectionId) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
        >
          PulseCare HMS
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={() => handleSectionLink('overview')}
            className="hover:text-cyan-400 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('departments')}
            className="hover:text-cyan-400 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Departments
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('specialists')}
            className="hover:text-cyan-400 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Specialists
          </button>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="hover:text-cyan-400 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Care Portal
          </Link>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="inline-flex items-center justify-center rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            {isAuthenticated ? 'Open Dashboard' : 'Sign In'}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 text-slate-200 hover:bg-slate-900 cursor-pointer"
          >
            <span className="sr-only">Menu</span>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => handleSectionLink('overview')}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-200 hover:text-cyan-400"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('departments')}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-200 hover:text-cyan-400"
          >
            Departments
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('specialists')}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-200 hover:text-cyan-400"
          >
            Specialists
          </button>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 text-sm font-medium text-slate-200 hover:text-cyan-400"
          >
            Care Portal
          </Link>
        </div>
      )}
    </header>
  );
}
