import { useState } from "react";
import { Icon, IconName } from "../../components/admin/AdminIcons";
import { StatusBadge, Topbar, adminNavigate } from "../../components/admin/AdminUI";

export default function DashboardPage() {
  const [range, setRange] = useState("This Month");
  const [query, setQuery] = useState("");

  const registrants = [
    { initials: "NA", name: "Nadia Anindita", email: "nadia.a@gmail.com", event: "Floral Table Arrangement", date: "24 May 2025", phone: "0812 8890 1245", status: "Paid" },
    { initials: "RS", name: "Raisa Setiawan", email: "raisa.s@gmail.com", event: "Hand-Tied Bouquet Class", date: "28 May 2025", phone: "0878 2301 7762", status: "Pending" },
    { initials: "DM", name: "Dinda Maharani", email: "dinda.m@gmail.com", event: "Basic Flower Arrangement", date: "02 Jun 2025", phone: "0819 7732 8110", status: "Paid" },
    { initials: "SA", name: "Sari Anggraini", email: "sari.a@gmail.com", event: "Floral Table Arrangement", date: "24 May 2025", phone: "0857 1290 4421", status: "Paid" },
    { initials: "MF", name: "Maya Fadhilah", email: "maya.f@gmail.com", event: "Wedding Bouquet Workshop", date: "08 Jun 2025", phone: "0813 6501 9934", status: "Failed" },
  ];

  const rows = registrants.filter((r) =>
    `${r.name} ${r.event}`.toLowerCase().includes(query.toLowerCase()),
  );

  const stats = [
    { label: "Total Active Events", value: "12", change: "+2 this month", icon: "calendar" as IconName, tone: "emerald", path: "/admin/events" },
    { label: "Total Event Registrants", value: "248", change: "+18.4% from last month", icon: "users" as IconName, tone: "burgundy", path: "/admin/participants" },
    { label: "Monthly Revenue", value: "Rp 42.8M", change: "+12.6% from last month", icon: "money" as IconName, tone: "gold", path: "/admin/reports" },
    { label: "Products Out of Stock", value: "7", change: "Needs your attention", icon: "warning" as IconName, tone: "charcoal", path: "/admin/products" },
  ];

  return (
    <>
      <Topbar
        title="Dashboard Overview"
        subtitle="Welcome back, Amelia. Here’s what’s happening today."
      >
        <label className="date-filter">
          <Icon name="calendar" size={17} />
          <select value={range} onChange={(e) => setRange(e.target.value)}>
            <option>This Month</option>
            <option>Last Month</option>
            <option>This Year</option>
          </select>
        </label>
      </Topbar>
      <main className="content">
        <section className="stats-grid">
          {stats.map((stat) => (
            <button
              type="button"
              className="stat-card"
              key={stat.label}
              onClick={() => adminNavigate(stat.path)}
              aria-label={`Go to ${stat.label}`}
            >
              <div className={`stat-icon ${stat.tone}`}>
                <Icon name={stat.icon} size={21} />
              </div>
              <div className="stat-copy">
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
                <small className={stat.change.includes("+") ? "positive" : ""}>{stat.change}</small>
              </div>
            </button>
          ))}
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Recent Registrants</h2>
              <p>Latest event registrations from your website</p>
            </div>
            <div className="panel-tools">
              <label className="search-box">
                <Icon name="search" size={17} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search registrants..."
                />
              </label>
              <button
                type="button"
                className="text-button"
                onClick={() => adminNavigate("/admin/participants")}
              >
                View all
              </button>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Registrant</th>
                  <th>Selected Event</th>
                  <th>WhatsApp</th>
                  <th>Payment Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.name}>
                    <td>
                      <div className="person">
                        <span>{r.initials}</span>
                        <div>
                          <strong>{r.name}</strong>
                          <small>{r.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="event-cell">
                        <strong>{r.event}</strong>
                        <small>{r.date}</small>
                      </div>
                    </td>
                    <td className="medium">{r.phone}</td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td>
                      <button type="button" className="row-arrow">
                        <Icon name="chevron" size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <p>
              Showing <strong>1–{rows.length}</strong> of <strong>248</strong> registrants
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