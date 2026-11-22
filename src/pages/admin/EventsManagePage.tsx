import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { Icon } from "../../components/admin/AdminIcons";
import { Topbar, adminNavigate } from "../../components/admin/AdminUI";

type EventItem = {
  id: number;
  title: string;
  category: string;
  date: string;
  time: string;
  filled: number;
  quota: number;
  price: string;
  color: string;
  image?: string;
};

const initialEvents: EventItem[] = [
  { id: 1, title: "Floral Table Arrangement", category: "Bulanan", date: "24 May 2025", time: "10:00 – 13:00", filled: 8, quota: 10, price: "650.000", color: "#c6b2a6" },
  { id: 2, title: "Hand-Tied Bouquet Class", category: "Harian", date: "28 May 2025", time: "14:00 – 16:30", filled: 10, quota: 10, price: "450.000", color: "#a69a8a" },
  { id: 3, title: "Basic Flower Arrangement", category: "Harian", date: "02 Jun 2025", time: "10:00 – 12:30", filled: 6, quota: 12, price: "425.000", color: "#d9c4bb" },
  { id: 4, title: "Wedding Bouquet Workshop", category: "Bulanan", date: "08 Jun 2025", time: "09:00 – 14:00", filled: 7, quota: 8, price: "1.250.000", color: "#b9aa99" },
  { id: 5, title: "Ikebana: The Art of Simplicity", category: "Bulanan", date: "15 Jun 2025", time: "10:00 – 13:00", filled: 4, quota: 10, price: "750.000", color: "#8f9c88" },
];

function toInputDate(displayDate?: string): string {
  if (!displayDate) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(displayDate)) return displayDate;
  const parsed = new Date(displayDate);
  if (Number.isNaN(parsed.getTime())) return "";
  const yyyy = parsed.getFullYear();
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const dd = String(parsed.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatDisplayDate(inputDate: string): string {
  if (!inputDate) return "20 Jun 2025";
  const [yyyy, mm, dd] = inputDate.split("-").map(Number);
  if (!yyyy || !mm || !dd) return inputDate;
  const dateObj = new Date(yyyy, mm - 1, dd);
  return dateObj.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function EventModal({
  event,
  onClose,
  onSave,
}: {
  event: EventItem | null;
  onClose: () => void;
  onSave: (event: EventItem) => void;
}) {
  const [title, setTitle] = useState(event?.title ?? "");
  const [category, setCategory] = useState(event?.category ?? "Harian");
  const [date, setDate] = useState(toInputDate(event?.date));
  const [time, setTime] = useState(event?.time ?? "");
  const [price, setPrice] = useState(event?.price ?? "");
  const [quota, setQuota] = useState(event?.quota.toString() ?? "10");
  const [image, setImage] = useState<string | undefined>(event?.image);
  const [fileName, setFileName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const previewUrl = URL.createObjectURL(file);
    setImage(previewUrl);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      id: event?.id ?? Date.now(),
      title,
      category,
      date: formatDisplayDate(date),
      time: time || "10:00 – 13:00",
      price: price || "500.000",
      quota: Number(quota),
      filled: event?.filled ?? 0,
      color: event?.color ?? "#c8b5aa",
      image,
    });
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="admin-eyebrow">{event ? "EDIT EVENT" : "NEW EVENT"}</span>
            <h2>{event ? "Update Event Details" : "Add New Event"}</h2>
            <p>Fill in the details to publish your Kalerose event.</p>
          </div>
          <button type="button" onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="full">
              Event Title
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Floral Table Arrangement"
              />
            </label>
            <label>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>Harian</option>
                <option>Bulanan</option>
              </select>
            </label>
            <label>
              Date
              <input
                required
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker?.()}
              />
            </label>
            <label>
              Schedule
              <input
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="10:00 – 13:00"
              />
            </label>
            <label>
              Quota Limit
              <input
                required
                min="1"
                type="number"
                value={quota}
                onChange={(e) => setQuota(e.target.value)}
              />
            </label>
            <label className="full">
              Price (Rp)
              <div className="price-input">
                <span>Rp</span>
                <input
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="500.000"
                />
              </div>
            </label>
            <div className="full">
              <span style={{ display: "block", fontSize: "9px", color: "#4e4a46", fontWeight: 600 }}>
                Banner Image
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <div
                className="upload-box"
                style={{ cursor: "pointer" }}
                onClick={() => fileInputRef.current?.click()}
              >
                {image ? (
                  <img
                    src={image}
                    alt="Banner preview"
                    style={{ width: "56px", height: "42px", borderRadius: "5px", objectFit: "cover" }}
                  />
                ) : (
                  <span>
                    <Icon name="upload" />
                  </span>
                )}
                <div>
                  <strong>{fileName || (image ? "Banner image uploaded" : "Click to upload banner image")}</strong>
                  <small>PNG, JPG or WEBP (recommended 1200 × 600px)</small>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                >
                  {image ? "Change" : "Browse"}
                </button>
              </div>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>
              Cancel
            </button>
            <button className="primary-button" type="submit">
              {event ? "Save Changes" : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EventsManagePage() {
  const [events, setEvents] = useState(initialEvents);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Events");
  const [editing, setEditing] = useState<EventItem | null | undefined>(undefined);

  const visible = events.filter(
    (event) =>
      (category === "All Events" || event.category === category) &&
      event.title.toLowerCase().includes(query.toLowerCase()),
  );

  const saveEvent = (event: EventItem) => {
    setEvents((items) =>
      items.some((item) => item.id === event.id)
        ? items.map((item) => (item.id === event.id ? event : item))
        : [event, ...items],
    );
    setEditing(undefined);
  };

  return (
    <>
      <Topbar
        title="Event Management"
        subtitle="Create, schedule, and manage your workshops and events."
      >
        <button type="button" className="primary-button" onClick={() => setEditing(null)}>
          <Icon name="plus" size={18} />
          Create Event
        </button>
      </Topbar>
      <main className="content">
        <section className="mini-stats">
          <div>
            <span className="mini-icon">
              <Icon name="events" />
            </span>
            <p>
              <strong>{events.length}</strong>
              <small>Total Events</small>
            </p>
          </div>
          <div>
            <span className="mini-icon green">
              <Icon name="calendar" />
            </span>
            <p>
              <strong>4</strong>
              <small>Upcoming</small>
            </p>
          </div>
          <div>
            <span className="mini-icon burgundy">
              <Icon name="users" />
            </span>
            <p>
              <strong>35</strong>
              <small>Total Participants</small>
            </p>
          </div>
        </section>
        <section className="panel">
          <div className="panel-head events-head">
            <div>
              <h2>Event List</h2>
              <p>All Kalerose classes and workshop schedules</p>
            </div>
            <div className="panel-tools">
              <label className="search-box">
                <Icon name="search" size={17} />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events..." />
              </label>
              <select className="select-filter" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>All Events</option>
                <option>Harian</option>
                <option>Bulanan</option>
              </select>
            </div>
          </div>
          <div className="table-wrap event-table">
            <table>
              <thead>
                <tr>
                  <th>Event Title</th>
                  <th>Event Type</th>
                  <th>Date & Schedule</th>
                  <th>Quota</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <div className="event-title-cell">
                        {event.image ? (
                          <img
                            src={event.image}
                            alt={event.title}
                            style={{ width: "45px", height: "38px", borderRadius: "5px", objectFit: "cover" }}
                          />
                        ) : (
                          <span className="event-thumb" style={{ background: event.color }}>
                            <i />
                            <i />
                            <i />
                          </span>
                        )}
                        <strong>{event.title}</strong>
                      </div>
                    </td>
                    <td>
                      <span className={`type-badge ${event.category.toLowerCase()}`}>{event.category}</span>
                    </td>
                    <td>
                      <div className="event-cell">
                        <strong>{event.date}</strong>
                        <small>{event.time} WIB</small>
                      </div>
                    </td>
                    <td>
                      <div className="quota">
                        <div>
                          <span>
                            {event.filled}/{event.quota}
                          </span>
                          <small>{event.filled === event.quota ? "Full" : "Filled"}</small>
                        </div>
                        <i>
                          <b style={{ width: `${(event.filled / event.quota) * 100}%` }} />
                        </i>
                      </div>
                    </td>
                    <td>
                      <strong>Rp {event.price}</strong>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          title="View participants"
                          onClick={() => {
                            sessionStorage.setItem("selectedEventFilter", event.title);
                            adminNavigate("/admin/participants");
                          }}
                        >
                          <Icon name="eye" size={17} />
                        </button>
                        <button type="button" title="Edit" onClick={() => setEditing(event)}>
                          <Icon name="edit" size={17} />
                        </button>
                        <button
                          type="button"
                          className="danger"
                          title="Delete"
                          onClick={() => setEvents((items) => items.filter((item) => item.id !== event.id))}
                        >
                          <Icon name="trash" size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <p>
              Showing <strong>{visible.length}</strong> of <strong>{events.length}</strong> events
            </p>
            <div>
              <button type="button" disabled>Previous</button>
              <button type="button">Next</button>
            </div>
          </div>
        </section>
      </main>
      {editing !== undefined && (
        <EventModal event={editing} onClose={() => setEditing(undefined)} onSave={saveEvent} />
      )}
    </>
  );
}