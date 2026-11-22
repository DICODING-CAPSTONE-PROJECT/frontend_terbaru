import { useEffect, useState } from "react";
import { Icon } from "../../components/admin/AdminIcons";
import { Topbar } from "../../components/admin/AdminUI";

type Participant = {
  id: number;
  initials: string;
  name: string;
  email: string;
  event: string;
  phone: string;
  tickets: number;
  date: string;
  status: "Paid" | "Pending";
};

const initialParticipants: Participant[] = [
  { id: 1, initials: "NA", name: "Nadia Anindita", email: "nadia.a@gmail.com", event: "Floral Table Arrangement", phone: "0812 8890 1245", tickets: 2, date: "18 May 2025", status: "Paid" },
  { id: 2, initials: "RS", name: "Raisa Setiawan", email: "raisa.s@gmail.com", event: "Hand-Tied Bouquet Class", phone: "0878 2301 7762", tickets: 1, date: "19 May 2025", status: "Pending" },
  { id: 3, initials: "DM", name: "Dinda Maharani", email: "dinda.m@gmail.com", event: "Basic Flower Arrangement", phone: "0819 7732 8110", tickets: 1, date: "20 May 2025", status: "Paid" },
  { id: 4, initials: "SA", name: "Sari Anggraini", email: "sari.a@gmail.com", event: "Floral Table Arrangement", phone: "0857 1290 4421", tickets: 2, date: "21 May 2025", status: "Paid" },
  { id: 5, initials: "MF", name: "Maya Fadhilah", email: "maya.f@gmail.com", event: "Wedding Bouquet Workshop", phone: "0813 6501 9934", tickets: 1, date: "22 May 2025", status: "Pending" },
];

export default function ParticipantsPage() {
  const [participants, setParticipants] = useState(initialParticipants);
  const [query, setQuery] = useState("");
  const [eventFilter, setEventFilter] = useState("All Events");
  useEffect(() => {
    const savedEvent = sessionStorage.getItem("selectedEventFilter");
    if (savedEvent) {
      setEventFilter(savedEvent);
      sessionStorage.removeItem("selectedEventFilter");
    }
  }, []);

  const visible = participants.filter(
    (participant) =>
      (eventFilter === "All Events" || participant.event === eventFilter) &&
      `${participant.name} ${participant.phone}`.toLowerCase().includes(query.toLowerCase()),
  );

  const exportCsv = () => {
    const rows = [
      ["Name", "WhatsApp", "Event", "Ticket Qty", "Registration Date", "Payment Status"],
      ...visible.map((item) => [
        item.name,
        item.phone,
        item.event,
        String(item.tickets),
        item.date,
        item.status,
      ]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "kalerose-event-participants.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Topbar
        title="Event Participants"
        subtitle="Track registrations, tickets, and payment confirmation."
      >
        <button type="button" className="outline-button" onClick={exportCsv}>
          <Icon name="download" size={17} />
          Export CSV
        </button>
      </Topbar>
      <main className="content">
        <section className="panel">
          <div className="panel-head participants-head">
            <div>
              <h2>Participant Directory</h2>
              <p>{participants.length} registrations across active events</p>
            </div>
            <div className="panel-tools">
              <select
                className="select-filter event-filter"
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
              >
                <option>All Events</option>
                {Array.from(new Set(participants.map((item) => item.event))).map((event) => (
                  <option key={event}>{event}</option>
                ))}
              </select>
              <label className="search-box">
                <Icon name="search" size={17} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search participant..."
                />
              </label>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Participant Name</th>
                  <th>WhatsApp Number</th>
                  <th>Ticket Qty</th>
                  <th>Registration Date</th>
                  <th>Payment Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((participant) => (
                  <tr key={participant.id}>
                    <td>
                      <div className="person">
                        <span>{participant.initials}</span>
                        <div>
                          <strong>{participant.name}</strong>
                          <small>{participant.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <a
                        className="whatsapp-link"
                        href={`https://wa.me/62${participant.phone.replace(/\D/g, "").slice(1)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>
                          <Icon name="phone" size={13} />
                        </span>
                        {participant.phone}
                      </a>
                    </td>
                    <td>
                      <span className="ticket-count">{participant.tickets}</span>
                    </td>
                    <td className="medium">{participant.date}</td>
                    <td>
                      <select
                        className={`payment-select ${participant.status.toLowerCase()}`}
                        value={participant.status}
                        onChange={(e) =>
                          setParticipants((items) =>
                            items.map((item) =>
                              item.id === participant.id
                                ? { ...item, status: e.target.value as "Paid" | "Pending" }
                                : item,
                            ),
                          )
                        }
                      >
                        <option>Paid</option>
                        <option>Pending</option>
                      </select>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="danger"
                          title="Delete participant"
                          onClick={() =>
                            setParticipants((items) =>
                              items.filter((item) => item.id !== participant.id),
                            )
                          }
                        >
                          <Icon name="trash" size={16} />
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
              Showing <strong>{visible.length}</strong> of <strong>{participants.length}</strong>{" "}
              participants
            </p>
            <div>
              <button type="button" disabled>Previous</button>
              <button type="button">Next</button>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}