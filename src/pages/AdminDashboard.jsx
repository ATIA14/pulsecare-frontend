import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import api from '../api/axios.js';
import DoctorAvatar from '../components/DoctorAvatar.jsx';
import StatusLabel from '../components/StatusLabel.jsx';

const DEPARTMENTS = ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics'];
const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export default function AdminDashboard({ user }) {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    completedRevenue: 0,
    departmentBreakdown: [],
  });
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [creatingDoctor, setCreatingDoctor] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [apptFilter, setApptFilter] = useState('All');
  const [updatingApptId, setUpdatingApptId] = useState(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    department: 'Cardiology',
    specialization: '',
    qualifications: 'MD, Board Certified',
    experience: '8',
    consultationFee: '175',
    availability: '09:00 AM, 11:00 AM, 02:00 PM, 04:00 PM',
    bio: '',
    password: '',
  });

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, docRes, apptRes] = await Promise.all([
        api.get('/appointments/admin/stats'),
        api.get('/doctors'),
        api.get('/appointments'),
      ]);
      setStats(statsRes.data.stats);
      setDoctors(docRes.data.doctors || []);
      setAppointments(apptRes.data.appointments || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load hospital operations data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const filteredAppointments = useMemo(() => {
    if (apptFilter === 'All') return appointments;
    return appointments.filter((a) => a.status === apptFilter);
  }, [appointments, apptFilter]);

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    try {
      setCreatingDoctor(true);
      await api.post('/doctors', {
        ...form,
        experience: Number(form.experience),
        consultationFee: Number(form.consultationFee),
      });
      setForm({
        name: '',
        email: '',
        department: 'Cardiology',
        specialization: '',
        qualifications: 'MD, Board Certified',
        experience: '8',
        consultationFee: '175',
        availability: '09:00 AM, 11:00 AM, 02:00 PM, 04:00 PM',
        bio: '',
        password: '',
      });
      setShowAddForm(false);
      setFeedback('New specialist added to the directory.');
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add specialist.');
    } finally {
      setCreatingDoctor(false);
    }
  };

  const handleDeleteDoctor = async (id) => {
    try {
      setDeletingId(id);
      setError('');
      setFeedback('');
      await api.delete(`/doctors/${id}`);
      setConfirmDeleteId(null);
      setFeedback('Specialist removed from active roster.');
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove specialist.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleAdminStatusChange = async (apptId, nextStatus) => {
    try {
      setUpdatingApptId(apptId);
      setError('');
      await api.patch(`/appointments/${apptId}/clinical`, { status: nextStatus });
      await loadAdminData();
      setFeedback(`Appointment status updated to ${nextStatus}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update appointment.');
    } finally {
      setUpdatingApptId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Hospital Administration Console
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Signed in as {user.name} · Monitor clinical volume, manage specialists, and
            oversee bookings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-300 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>{showAddForm ? 'Close Form' : 'Add Specialist'}</span>
        </button>
      </div>

      {/* 4-Column Admin KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Total Patients</p>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-50">
            {stats.totalPatients}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Total Doctors</p>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-cyan-300">
            {stats.totalDoctors}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Total Appointments</p>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-amber-300">
            {stats.totalAppointments}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Completed Revenue</p>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-emerald-300">
            ${Number(stats.completedRevenue || 0).toLocaleString()}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {feedback}
        </div>
      )}

      {/* Add Doctor Form */}
      {showAddForm && (
        <section className="rounded-xl border border-cyan-400/30 bg-slate-900/80 p-6">
          <h2 className="text-lg font-semibold text-slate-50">
            Onboard New Specialist
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Add a physician to the public directory and optionally provision their
            doctor login password.
          </p>

          <form
            onSubmit={handleCreateDoctor}
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Dr. Nora Alverez"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Clinical Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nora.alverez@pulsecare.hms"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Department
              </label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Specialization
              </label>
              <input
                type="text"
                required
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                placeholder="Pediatric Pulmonology"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Experience (Years)
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 font-mono-tabular focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Consultation Fee ($)
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 font-mono-tabular focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Qualifications
              </label>
              <input
                type="text"
                value={form.qualifications}
                onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Time Slots (comma-separated)
              </label>
              <input
                type="text"
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 font-mono-tabular focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Portal Password (Optional)
              </label>
              <input
                type="password"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 6 chars to enable login"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-slate-300">
                Clinical Biography
              </label>
              <input
                type="text"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Brief clinical focus and patient care approach..."
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={creatingDoctor}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-60 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{creatingDoctor ? 'Adding...' : 'Save Specialist'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Specialist Roster Table */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-50">
            Active Specialist Roster
          </h2>
          <span className="font-mono-tabular text-xs text-slate-400">
            {doctors.length} physicians
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-xs font-medium text-slate-400">
              <tr>
                <th className="px-6 py-3">Physician</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-right">Exp</th>
                <th className="px-4 py-3 text-right">Fee</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    Loading specialist roster...
                  </td>
                </tr>
              ) : doctors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    No specialists registered yet. Click Add Specialist to onboard one.
                  </td>
                </tr>
              ) : (
                doctors.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <DoctorAvatar
                          src={doc.avatar}
                          name={doc.name}
                          department={doc.department}
                          className="h-9 w-9 text-xs"
                        />
                        <div>
                          <p className="font-medium text-slate-100">{doc.name}</p>
                          <p className="text-xs text-slate-400">{doc.specialization}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">{doc.department}</td>
                    <td className="px-4 py-3.5 text-right font-mono-tabular text-slate-300">
                      {doc.experience}y
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-tabular font-medium text-slate-100">
                      ${doc.consultationFee}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      {confirmDeleteId === doc._id ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={deletingId === doc._id}
                            onClick={() => handleDeleteDoctor(doc._id)}
                            className="rounded bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-400 cursor-pointer"
                          >
                            {deletingId === doc._id ? 'Removing...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(doc._id)}
                          aria-label={`Remove ${doc.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Hospital Appointments Ledger */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-800 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-slate-50">
            Hospital Appointments Ledger
          </h2>
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1">
            {['All', ...STATUS_OPTIONS].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setApptFilter(status)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  apptFilter === status
                    ? 'bg-slate-800 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-xs font-medium text-slate-400">
              <tr>
                <th className="px-6 py-3">Patient</th>
                <th className="px-4 py-3">Specialist</th>
                <th className="px-4 py-3">Date &amp; Slot</th>
                <th className="px-4 py-3 text-right">Fee</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    No appointments match this status filter.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((appt) => (
                  <tr key={appt._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-100">
                        {appt.patient?.name || 'Patient'}
                      </p>
                      <p className="text-xs text-slate-400">{appt.patient?.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-200">
                        {appt.doctor?.name || 'Removed Specialist'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {appt.doctor?.department || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono-tabular text-xs text-slate-300">
                      <div>{appt.appointmentDate}</div>
                      <div className="text-cyan-300">{appt.timeSlot}</div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-tabular text-slate-200">
                      ${appt.consultationFee || appt.doctor?.consultationFee || 0}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusLabel status={appt.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <select
                        aria-label={`Change status for ${appt.patient?.name || 'appointment'}`}
                        disabled={updatingApptId === appt._id}
                        value={appt.status}
                        onChange={(e) =>
                          handleAdminStatusChange(appt._id, e.target.value)
                        }
                        className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
