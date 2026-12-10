import { useCallback, useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from "firebase/firestore";
import toast from "react-hot-toast";

import { db } from "../../firebase/firebase";

const EMPTY_EVENT = {
  title: "",
  description: "",
  date: "",
  time: "",
  registrationClose: "",
  registrationUrl: "",
  prize: "",
  mode: "",
  status: "Coming Soon",
  featured: false,
};
const STATUSES = ["Coming Soon", "Registration Open", "Live", "Completed", "Registration Closed"];

function EventForm({ value, onChange, onSubmit, onCancel, saving, submitLabel }) {
  const fields = [
    ["title", "Event title", "text", true],
    ["date", "Date or schedule", "text", false],
    ["time", "Time and timezone", "text", false],
    ["registrationClose", "Registration deadline", "text", false],
    ["registrationUrl", "Registration URL (HTTPS)", "url", false],
    ["prize", "Prize information", "text", false],
    ["mode", "Game mode", "text", false],
  ];

  return (
    <form
      onSubmit={(event) => { event.preventDefault(); onSubmit(); }}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([name, label, type, required]) => (
          <div key={name} className={name === "registrationUrl" ? "sm:col-span-2" : ""}>
            <label htmlFor={`event-${name}`} className="mb-2 block text-sm text-slate-300">{label}</label>
            <input
              id={`event-${name}`}
              type={type}
              value={value[name] || ""}
              onChange={(event) => onChange({ ...value, [name]: event.target.value })}
              required={required}
              maxLength={name === "title" ? 100 : name === "description" ? 2000 : 250}
              className="w-full rounded-xl border border-white/10 bg-slate-900 p-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
            />
          </div>
        ))}

        <div>
          <label htmlFor="event-status" className="mb-2 block text-sm text-slate-300">Status</label>
          <select
            id="event-status"
            value={value.status}
            onChange={(event) => onChange({ ...value, status: event.target.value })}
            className="w-full rounded-xl border border-white/10 bg-slate-900 p-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>

        <label className="flex items-center gap-3 self-end rounded-xl border border-white/10 p-3 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={Boolean(value.featured)}
            onChange={(event) => onChange({ ...value, featured: event.target.checked })}
            className="h-4 w-4 accent-sky-300"
          />
          Feature this event on the homepage
        </label>

        <div className="sm:col-span-2">
          <label htmlFor="event-description" className="mb-2 block text-sm text-slate-300">Description and rules</label>
          <textarea
            id="event-description"
            rows={4}
            maxLength={2000}
            value={value.description || ""}
            onChange={(event) => onChange({ ...value, description: event.target.value })}
            className="w-full resize-y rounded-xl border border-white/10 bg-slate-900 p-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} disabled={saving} className="rounded-xl border border-white/20 px-5 py-3 font-semibold text-white hover:bg-white/5 disabled:opacity-50">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="rounded-xl bg-sky-300 px-5 py-3 font-bold text-slate-950 hover:bg-sky-200 disabled:opacity-50">
          {saving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

function cleanEvent(value) {
  const event = Object.fromEntries(Object.entries(EMPTY_EVENT).map(([key, defaultValue]) => {
    const fieldValue = value[key] ?? defaultValue;
    return [key, typeof fieldValue === "string" ? fieldValue.trim() : Boolean(fieldValue)];
  }));
  if (!event.title) throw new Error("Event title is required.");
  if (event.registrationUrl) {
    const url = new URL(event.registrationUrl);
    if (url.protocol !== "https:") throw new Error("Registration links must use HTTPS.");
  }
  return event;
}

function EventManager() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formValue, setFormValue] = useState(EMPTY_EVENT);
  const [saving, setSaving] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const snapshot = await getDocs(collection(db, "events"));
      setEvents(snapshot.docs.map((eventDoc) => ({ id: eventDoc.id, ...eventDoc.data() })));
    } catch (error) {
      console.error("Unable to load admin event records.", error);
      setLoadError(true);
      toast.error("Event records could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadEvents(); }, [loadEvents]);

  async function addEvent() {
    setSaving(true);
    try {
      const event = cleanEvent(formValue);
      const created = await addDoc(collection(db, "events"), event);
      setEvents((current) => [...current, { id: created.id, ...event }]);
      setShowAdd(false);
      setFormValue(EMPTY_EVENT);
      toast.success("Event added.");
    } catch (error) {
      console.error("Unable to create event.", error);
      toast.error(error.message || "Event could not be created.");
    } finally {
      setSaving(false);
    }
  }

  async function saveEvent(eventId) {
    setSaving(true);
    try {
      const event = cleanEvent(formValue);
      await updateDoc(doc(db, "events", eventId), event);
      setEvents((current) => current.map((item) => item.id === eventId ? { ...item, ...event } : item));
      setEditing(null);
      setFormValue(EMPTY_EVENT);
      toast.success("Event updated.");
    } catch (error) {
      console.error("Unable to update event.", error);
      toast.error(error.message || "Event could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteEvent(eventId) {
    if (!window.confirm("Delete this event?")) return;
    try {
      await deleteDoc(doc(db, "events", eventId));
      setEvents((current) => current.filter((event) => event.id !== eventId));
      toast.success("Event deleted.");
    } catch (error) {
      console.error("Unable to delete event.", error);
      toast.error("Event could not be deleted. Please try again.");
    }
  }

  return (
    <section className="min-w-0 p-5 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-white sm:text-4xl">Event manager</h1>
        <button
          type="button"
          onClick={() => { setShowAdd((current) => !current); setEditing(null); setFormValue(EMPTY_EVENT); }}
          className="rounded-xl bg-sky-300 px-5 py-3 font-bold text-slate-950 hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-100"
        >
          {showAdd ? "Close" : "Add event"}
        </button>
      </div>

      {showAdd && (
        <div className="mb-7">
          <EventForm value={formValue} onChange={setFormValue} onSubmit={addEvent} onCancel={() => setShowAdd(false)} saving={saving} submitLabel="Create event" />
        </div>
      )}

      {editing && (
        <div className="mb-7">
          <EventForm value={formValue} onChange={setFormValue} onSubmit={() => saveEvent(editing)} onCancel={() => setEditing(null)} saving={saving} submitLabel="Save changes" />
        </div>
      )}

      {loading && <p role="status" className="py-8 text-slate-300">Loading events…</p>}
      {!loading && loadError && (
        <button type="button" onClick={loadEvents} className="rounded-xl border border-white/20 px-5 py-3 text-white">Try loading again</button>
      )}
      {!loading && !loadError && events.length === 0 && (
        <p className="rounded-2xl border border-white/10 p-8 text-slate-300">No events have been added.</p>
      )}

      {!loading && !loadError && <div className="space-y-5">
        {events.map((event) => (
          <article key={event.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">{event.title || "Untitled event"}</h2>
                {event.status && <span className="mt-2 inline-flex rounded-full bg-orange-300/10 px-3 py-1 text-xs text-orange-100">{event.status}</span>}
              </div>
              {event.featured && <span className="rounded-full bg-sky-300/10 px-3 py-1 text-xs font-medium text-sky-100">Featured</span>}
            </div>
            {event.description && <p className="mt-4 whitespace-pre-wrap leading-6 text-slate-300">{event.description}</p>}
            <dl className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
              {[["Date", event.date], ["Time", event.time], ["Mode", event.mode], ["Prize", event.prize], ["Registration closes", event.registrationClose]].filter(([, value]) => value).map(([label, value]) => (
                <div key={label}><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1">{value}</dd></div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => { setShowAdd(false); setEditing(event.id); setFormValue(Object.fromEntries(Object.entries(EMPTY_EVENT).map(([key, defaultValue]) => [key, event[key] ?? defaultValue]))); }} className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/5">Edit event</button>
              <button type="button" onClick={() => deleteEvent(event.id)} className="rounded-lg border border-red-300/20 px-4 py-2 text-sm font-semibold text-red-200 hover:bg-red-300/10">Delete event</button>
            </div>
          </article>
        ))}
      </div>}
    </section>
  );
}

export default EventManager;
