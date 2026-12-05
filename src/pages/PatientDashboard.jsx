import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarPlus, FileText, X } from 'lucide-react';
import api from '../api/axios.js';
import DoctorAvatar from '../components/DoctorAvatar.jsx';
import StatusLabel from '../components/StatusLabel.jsx';

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

export default function PatientDashboard({ user }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const preselectedId = searchParams.get('doctor') || '';

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [doctorId, setDoctorId] = useState(preselectedId);
  const [appointmentDate, setAppointmentDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [docRes, apptRes] = await Promise.all([
        api.get('/doctors'),
        api.get('/appointments'),
      ]);
      const docs = docRes.data.doctors || [];
      setDoctors(docs);
      setAppointments(apptRes.data.appointments || []);

      if (preselectedId && docs.some((d) => d._id === preselectedId)) {
        setDoctorId(preselectedId);
      } else if (!doctorId && docs.length > 0) {
        setDoctorId(docs[0]._id);
      }
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load clinical records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (preselectedId && doctors.some((d) => d._id === preselectedId)) {
      setDoctorId(preselectedId);
    }
  }, [preselectedId, doctors]);

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d._id === doctorId) || null,
    [doctors, doctorId]
  );

  useEffect(() => {
    if (selectedDoctor?.availability?.length) {
      setTimeSlot((prev) =>
        selectedDoctor.availability.includes(prev)
          ? prev
          : selectedDoctor.availability[0]
      );
    } else {
      setTimeSlot('');
    }
  }, [selectedDoctor]);

  const stats = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter((a) => a.status === 'Pending').length,
      confirmed: appointments.filter((a) => a.status === 'Confirmed').length,
      completed: appointments.filter((a) => a.status === 'Completed').length,
    };
  }, [appointments]);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    if (!doctorId || !appointmentDate || !timeSlot || !symptoms.trim()) {
      setError('Please select a specialist, date, time slot, and describe your symptoms.');
      return;
    }

    try {
      setBookingBusy(true);
      const { data } = await api.post('/appointments', {
        doctorId,
        appointmentDate,
        timeSlot,
        symptoms: symptoms.trim(),
      });
      setAppointments((prev) => [data.appointment, ...prev]);
      setSymptoms('');
      setFeedback(
        `Appointment requested with ${data.appointment?.doctor?.name || 'specialist'} on ${appointmentDate} at ${timeSlot}.`
      );
      if (preselectedId) {
        searchParams.delete('doctor');
        setSearchParams(searchParams, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to book appointment.');
    } finally {
      setBookingBusy(false);
    }
  };

  const handleCancelAppointment = async (id) => {
    try {
      setCancellingId(id);
      setError('');
      const { data } = await api.patch(`/appointments/${id}/cancel`);
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? data.appointment : a))
      );
      setConfirmCancelId(null);
      setFeedback('Pending appointment cancelled.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel appointment.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          Patient Care Portal
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Welcome, {user.name}. Schedule specialist consultations and review your
          prescriptions.
        </p>
      </div>

      {/* Patient KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Total Bookings</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-50">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Pending Review</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-amber-300">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Confirmed Visits</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-cyan-300">
            {stats.confirmed}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-medium text-slate-400">Completed Consults</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-emerald-300">
            {stats.completed}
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

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Book Appointment Form */}
        <section className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-4">
            <CalendarPlus className="h-5 w-5 text-cyan-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-50">
              Schedule Consultation
            </h2>
          </div>

          <form onSubmit={handleBookAppointment} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="specialist-select"
                className="block text-sm font-medium text-slate-300"
              >
                Specialist
              </label>
              <select
                id="specialist-select"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              >
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.department} (${doc.consultationFee})
                  </option>
                ))}
              </select>
            </div>

            {selectedDoctor && (
              <div className="flex items-center gap-3 py-2 border-y border-slate-800/80">
                <DoctorAvatar
                  src={selectedDoctor.avatar}
                  name={selectedDoctor.name}
                  department={selectedDoctor.department}
                  className="h-11 w-11"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-100 truncate">
                    {selectedDoctor.specialization}
                  </p>
                  <p className="text-xs text-slate-400">
                    Fee:{' '}
                    <span className="font-mono-tabular text-slate-200">
                      ${selectedDoctor.consultationFee}
                    </span>
                  </p>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="visit-date"
                className="block text-sm font-medium text-slate-300"
              >
                Preferred Date
              </label>
              <input
                id="visit-date"
                type="date"
                required
                min={getTodayDateString()}
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 font-mono-tabular focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-300">
                Available Time Slots
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(selectedDoctor?.availability || []).map((slot) => {
                  const active = timeSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium font-mono-tabular transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                          : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="symptoms-input"
                className="block text-sm font-medium text-slate-300"
              >
                Symptoms &amp; Clinical Notes
              </label>
              <textarea
                id="symptoms-input"
                rows={3}
                required
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe symptoms, duration, or relevant history..."
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={bookingBusy || !doctorId}
              className="w-full rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-60 transition-colors duration-150 cursor-pointer"
            >
              {bookingBusy ? 'Booking...' : 'Confirm Booking Request'}
            </button>
          </form>
        </section>

        {/* Patient Appointments & Prescriptions */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-50">
              Your Appointments &amp; Prescriptions
            </h2>
            <span className="font-mono-tabular text-xs text-slate-400">
              {appointments.length} total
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
          ) : appointments.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-200">
                No appointments scheduled yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Select a specialist and time slot on the left to request your first
                visit.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((appt) => (
                <article
                  key={appt._id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <DoctorAvatar
                        src={appt.doctor?.avatar}
                        name={appt.doctor?.name || 'Specialist'}
                        department={appt.doctor?.department}
                        className="h-12 w-12"
                      />
                      <div>
                        <h3 className="text-base font-semibold text-slate-50">
                          {appt.doctor?.name || 'Assigned Specialist'}
                        </h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                          <span>{appt.doctor?.department || 'General'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular text-slate-300">
                            {appt.appointmentDate}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular text-slate-300">
                            {appt.timeSlot}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono-tabular text-sm font-medium text-slate-300">
                        ${appt.consultationFee || appt.doctor?.consultationFee || 0}
                      </span>
                      <StatusLabel status={appt.status} />
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-slate-300">
                    <span className="font-medium text-slate-400">Symptoms: </span>
                    {appt.symptoms}
                  </p>

                  {appt.prescription && (
                    <div className="mt-4 border-t border-slate-800 pt-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        <span>Doctor Prescription &amp; Instructions</span>
                      </div>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                        {appt.prescription}
                      </p>
                    </div>
                  )}

                  {appt.status === 'Pending' && (
                    <div className="mt-4 border-t border-slate-800 pt-3 flex items-center justify-end gap-2">
                      {confirmCancelId === appt._id ? (
                        <>
                          <span className="text-xs text-slate-400 mr-2">
                            Cancel this pending visit?
                          </span>
                          <button
                            type="button"
                            disabled={cancellingId === appt._id}
                            onClick={() => handleCancelAppointment(appt._id)}
                            className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-400 cursor-pointer"
                          >
                            {cancellingId === appt._id ? 'Cancelling...' : 'Confirm Cancel'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
                          >
                            Keep
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(appt._id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Cancel Appointment</span>
                        </button>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
