import { useEffect, useMemo, useState } from 'react';
import { Check, ClipboardEdit, FileCheck2 } from 'lucide-react';
import api from '../api/axios.js';
import StatusLabel from '../components/StatusLabel.jsx';

const FILTER_TABS = ['All', 'Pending', 'Confirmed', 'Completed'];

export default function DoctorDashboard({ user }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [editingId, setEditingId] = useState(null);
  const [prescriptionDraft, setPrescriptionDraft] = useState('');
  const [savingId, setSavingId] = useState(null);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/appointments');
      setAppointments(data.appointments || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load assigned patients.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedule();
  }, []);

  const counts = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter((a) => a.status === 'Pending').length,
      confirmed: appointments.filter((a) => a.status === 'Confirmed').length,
      completed: appointments.filter((a) => a.status === 'Completed').length,
    };
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    if (statusFilter === 'All') return appointments;
    return appointments.filter((a) => a.status === statusFilter);
  }, [appointments, statusFilter]);

  const handleConfirmBooking = async (appt) => {
    try {
      setSavingId(appt._id);
      setError('');
      setFeedback('');
      const { data } = await api.patch(`/appointments/${appt._id}/clinical`, {
        status: 'Confirmed',
      });
      setAppointments((prev) =>
        prev.map((item) => (item._id === appt._id ? data.appointment : item))
      );
      setFeedback(
        `Confirmed consultation with ${appt.patient?.name || 'patient'} for ${appt.appointmentDate} at ${appt.timeSlot}.`
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to confirm booking.');
    } finally {
      setSavingId(null);
    }
  };

  const openPrescriptionEditor = (appt) => {
    setEditingId(appt._id);
    setPrescriptionDraft(appt.prescription || '');
    setError('');
    setFeedback('');
  };

  const handleCompleteWithPrescription = async (e, appt) => {
    e.preventDefault();
    if (!prescriptionDraft.trim()) {
      setError('Please enter clinical instructions or a prescription before completing.');
      return;
    }

    try {
      setSavingId(appt._id);
      setError('');
      const { data } = await api.patch(`/appointments/${appt._id}/clinical`, {
        status: 'Completed',
        prescription: prescriptionDraft.trim(),
      });
      setAppointments((prev) =>
        prev.map((item) => (item._id === appt._id ? data.appointment : item))
      );
      setEditingId(null);
      setPrescriptionDraft('');
      setFeedback(
        `Consultation marked Completed and prescription saved for ${appt.patient?.name || 'patient'}.`
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save prescription.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          Physician Clinical Workbench
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {user.name}
          {user.department ? ` · ${user.department} Department` : ''} — Review patient
          bookings, confirm slots, and issue prescriptions.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Assigned Queue</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-50">
            {counts.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Awaiting Confirmation</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-amber-300">
            {counts.pending}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Confirmed Schedule</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-cyan-300">
            {counts.confirmed}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Completed Cases</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-emerald-300">
            {counts.completed}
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

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                statusFilter === tab
                  ? 'bg-slate-800 text-cyan-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <span className="font-mono-tabular text-xs text-slate-400">
          Showing {filteredAppointments.length} patient records
        </span>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-36 rounded-xl border border-slate-800 bg-slate-900/50 animate-pulse"
            />
          ))}
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-200">
            No appointments in this queue
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Switch filter tabs to view other patient consultations.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((appt) => {
            const isEditing = editingId === appt._id;

            return (
              <article
                key={appt._id}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-50">
                      {appt.patient?.name || 'Patient'}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 text-xs text-slate-400">
                      <span>{appt.patient?.email}</span>
                      {appt.patient?.phone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{appt.patient.phone}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-slate-200">
                        {appt.appointmentDate}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-cyan-300">
                        {appt.timeSlot}
                      </span>
                    </div>
                  </div>

                  <StatusLabel status={appt.status} />
                </div>

                <p className="mt-4 text-sm text-slate-300">
                  <span className="font-medium text-slate-400">Reported Symptoms: </span>
                  {appt.symptoms}
                </p>

                {appt.prescription && !isEditing && (
                  <div className="mt-4 border-t border-slate-800 pt-4">
                    <p className="text-xs font-semibold text-emerald-300">
                      Issued Prescription
                    </p>
                    <p className="mt-1.5 whitespace-pre-line text-sm text-slate-200">
                      {appt.prescription}
                    </p>
                  </div>
                )}

                {isEditing && (
                  <form
                    onSubmit={(e) => handleCompleteWithPrescription(e, appt)}
                    className="mt-4 border-t border-slate-800 pt-4 space-y-3"
                  >
                    <label
                      htmlFor={`rx-${appt._id}`}
                      className="block text-xs font-semibold text-cyan-300"
                    >
                      Clinical Prescription &amp; Follow-up Plan
                    </label>
                    <textarea
                      id={`rx-${appt._id}`}
                      rows={4}
                      required
                      value={prescriptionDraft}
                      onChange={(e) => setPrescriptionDraft(e.target.value)}
                      placeholder="Enter medication dosage, diagnostic orders, and follow-up timeline..."
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={savingId === appt._id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-60 cursor-pointer"
                      >
                        <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {savingId === appt._id
                            ? 'Saving...'
                            : 'Save Prescription & Mark Completed'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setPrescriptionDraft('');
                        }}
                        className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {!isEditing && appt.status !== 'Cancelled' && (
                  <div className="mt-5 border-t border-slate-800 pt-4 flex flex-wrap items-center gap-3">
                    {appt.status === 'Pending' && (
                      <button
                        type="button"
                        disabled={savingId === appt._id}
                        onClick={() => handleConfirmBooking(appt)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {savingId === appt._id ? 'Updating...' : 'Confirm Booking'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openPrescriptionEditor(appt)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/20 cursor-pointer"
                    >
                      <ClipboardEdit className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {appt.status === 'Completed'
                          ? 'Update Prescription'
                          : 'Prescribe & Complete'}
                      </span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
