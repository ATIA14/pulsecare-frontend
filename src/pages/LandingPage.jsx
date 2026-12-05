import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Calendar,
  HeartPulse,
  Search,
  Stethoscope,
} from 'lucide-react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import Navbar from '../components/Navbar.jsx';
import DoctorAvatar from '../components/DoctorAvatar.jsx';

gsap.registerPlugin(ScrollTrigger);

const DEPARTMENTS = [
  {
    name: 'Cardiology',
    icon: HeartPulse,
    accent: 'text-cyan-400',
    activeBorder: 'border-cyan-400 bg-cyan-400/10',
    focusArea: 'Coronary Intervention & Electrophysiology',
    summary:
      'Rapid 12-lead ECG diagnostics, structural heart care, and arrhythmia clinics.',
  },
  {
    name: 'Neurology',
    icon: Brain,
    accent: 'text-emerald-400',
    activeBorder: 'border-emerald-400 bg-emerald-400/10',
    focusArea: 'Cerebrovascular & Nerve Diagnostics',
    summary:
      'Acute stroke response, high-resolution EEG monitoring, and migraine therapy.',
  },
  {
    name: 'Pediatrics',
    icon: Baby,
    accent: 'text-amber-400',
    activeBorder: 'border-amber-400 bg-amber-400/10',
    focusArea: 'Developmental & Acute Child Medicine',
    summary:
      'Newborn wellness, adolescent preventive care, and pediatric respiratory support.',
  },
  {
    name: 'Orthopedics',
    icon: Bone,
    accent: 'text-rose-400',
    activeBorder: 'border-rose-400 bg-rose-400/10',
    focusArea: 'Joint Reconstruction & Sports Trauma',
    summary:
      'Minimally invasive arthroplasty, ligament stabilization, and guided rehabilitation.',
  },
];

const HOSPITAL_STATS = [
  { value: '42+', label: 'Board-Certified Specialists' },
  { value: '4', label: 'Clinical Departments' },
  { value: '12 min', label: 'Median Triage Intake' },
  { value: '24/7', label: 'Inpatient & Trauma Coverage' },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      try {
        setLoadingDoctors(true);
        const { data } = await api.get('/doctors');
        if (active) {
          setDoctors(data.doctors || []);
          setFetchError('');
        }
      } catch (err) {
        if (active) {
          setFetchError(
            err.response?.data?.message || 'Unable to load the specialist directory.'
          );
        }
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      const matchesDept =
        selectedDepartment === 'All' || doc.department === selectedDepartment;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.department.toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [doctors, selectedDepartment, searchQuery]);

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      if (prefersReducedMotion) return;

      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-media', {
        scale: 0.97,
        opacity: 0,
        duration: 0.8,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.stat-item', {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.stats-strip',
          start: 'top 90%',
          once: true,
        },
      });

      gsap.from('.dept-card', {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#departments',
          start: 'top 85%',
          once: true,
        },
      });
    },
    { scope: containerRef }
  );

  const handleDepartmentClick = (deptName) => {
    setSelectedDepartment((prev) => (prev === deptName ? 'All' : deptName));
    document.getElementById('specialists')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookNow = (doctorId) => {
    if (isAuthenticated) {
      navigate(`/dashboard?doctor=${doctorId}`);
    } else {
      navigate('/login', { state: { bookDoctorId: doctorId } });
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section id="overview" className="border-b border-slate-800/80">
          <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="hero-stagger text-sm font-medium text-cyan-400">
                  PulseCare Medical Center · Multi-Specialty Clinical Network
                </p>
                <h1
                  className="hero-stagger mt-4 font-bold tracking-tight text-slate-50 leading-[1.1] text-balance"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
                >
                  Coordinated specialist care, scheduled without friction.
                </h1>
                <p className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-slate-300">
                  Connect directly with board-certified cardiologists, neurologists,
                  pediatricians, and orthopedic surgeons. Book real-time clinic
                  slots, review digital prescriptions, and track every step of care.
                </p>

                <div className="hero-stagger mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById('specialists')
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-300 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    <span>Book Specialist Visit</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(isAuthenticated ? '/dashboard' : '/login')
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-slate-600 hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{isAuthenticated ? 'Go to Dashboard' : 'Patient & Staff Portal'}</span>
                  </button>
                </div>
              </div>

              <div className="hero-media lg:col-span-6">
                <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
                  <img
                    src="/src/assets/images/hero_hospital_atrium_1796444512799.jpg"
                    alt="PulseCare HMS architectural clinical wing at twilight"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <p className="text-xs font-medium text-cyan-300">
                      Main Clinical Pavilion
                    </p>
                    <p className="mt-1 text-sm text-slate-200 max-w-md">
                      Integrated outpatient diagnostics, surgical suites, and unified
                      electronic prescriptions under one roof.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Hospital Metrics Strip */}
            <div className="stats-strip mt-12 grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-8 lg:grid-cols-4 lg:gap-8">
              {HOSPITAL_STATS.map((stat) => (
                <div key={stat.label} className="stat-item">
                  <p className="font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Clickable Departments Section */}
        <section id="departments" className="border-b border-slate-800/80 bg-slate-950">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 text-balance">
                  Clinical Departments
                </h2>
                <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-400">
                  Select any department to filter available specialists and clinic
                  consultation slots below.
                </p>
              </div>
              {selectedDepartment !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedDepartment('All')}
                  className="self-start sm:self-auto text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Show All Departments
                </button>
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {DEPARTMENTS.map((dept) => {
                const Icon = dept.icon;
                const isActive = selectedDepartment === dept.name;

                return (
                  <button
                    key={dept.name}
                    type="button"
                    onClick={() => handleDepartmentClick(dept.name)}
                    aria-pressed={isActive}
                    className={`dept-card group text-left rounded-xl border p-6 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      isActive
                        ? dept.activeBorder
                        : 'border-slate-800 bg-slate-900/70 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className={`h-6 w-6 ${dept.accent}`} aria-hidden="true" />
                      <span className="text-xs font-medium text-slate-400 group-hover:text-slate-200 transition-colors">
                        {isActive ? 'Selected' : 'Filter'}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-slate-50">
                      {dept.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-slate-400">
                      {dept.focusArea}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {dept.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Live Specialist Directory */}
        <section id="specialists" className="bg-slate-950">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 text-balance">
                  Specialist Directory
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-400">
                  Search by physician name or clinical focus and reserve an open
                  consultation slot.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative min-w-[240px]">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search doctor or specialty..."
                    aria-label="Search specialists by name or specialization"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                  />
                </div>

                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  aria-label="Filter specialists by department"
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 cursor-pointer"
                >
                  <option value="All">All Departments</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.name} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {fetchError && (
              <div className="mt-8 rounded-xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
                {fetchError}
              </div>
            )}

            {loadingDoctors ? (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-72 rounded-xl border border-slate-800 bg-slate-900/50 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredDoctors.length === 0 ? (
              <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center">
                <Stethoscope
                  className="mx-auto h-8 w-8 text-slate-500"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-base font-semibold text-slate-100">
                  No matching specialists found
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Adjust your department filter or search query to view all physicians.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDepartment('All');
                    setSearchQuery('');
                  }}
                  className="mt-5 inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredDoctors.map((doc) => (
                  <article
                    key={doc._id}
                    className="specialist-card flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-6 transition-colors duration-150 hover:border-slate-700"
                  >
                    <div>
                      <div className="flex items-start gap-4">
                        <DoctorAvatar
                          src={doc.avatar}
                          name={doc.name}
                          department={doc.department}
                          className="h-16 w-16"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="text-lg font-semibold text-slate-50 truncate">
                            {doc.name}
                          </h3>
                          <p className="mt-0.5 text-sm font-medium text-cyan-400 truncate">
                            {doc.specialization}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                            <span>{doc.department}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{doc.experience} yrs exp</span>
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-xs font-medium text-slate-400">
                        {doc.qualifications}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-300 line-clamp-3">
                        {doc.bio ||
                          'Providing evidence-based outpatient diagnostics and individualized specialist care.'}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-slate-800/90 pt-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-400">Consultation Fee</p>
                        <p className="font-mono-tabular text-base font-semibold text-slate-50">
                          ${doc.consultationFee}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBookNow(doc._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-300 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      >
                        <Calendar className="h-4 w-4" aria-hidden="true" />
                        <span>Book Now</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-8 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-200">PulseCare HMS</span>
            <span aria-hidden="true">·</span>
            <span>Hospital Management &amp; Clinical Scheduling</span>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} PulseCare Medical Center. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
