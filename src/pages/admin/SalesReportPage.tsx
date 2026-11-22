import { FormEvent, useState } from "react";
import { Icon, IconName } from "../../components/admin/AdminIcons";
import { Topbar } from "../../components/admin/AdminUI";

type Transaction = {
  id: number;
  date: string;
  customer: string;
  type: "Bouquet" | "Custom" | "Event";
  amount: string;
  notes: string;
};

const initialTransactions: Transaction[] = [
  { id: 1, date: "24 May 2025", customer: "Aurelia Putri", type: "Bouquet", amount: "850.000", notes: "Kalerose Signature — website order" },
  { id: 2, date: "24 May 2025", customer: "Nadia Anindita", type: "Event", amount: "1.300.000", notes: "2 tickets — Floral Table Arrangement" },
  { id: 3, date: "23 May 2025", customer: "Felicia Tan", type: "Custom", amount: "2.450.000", notes: "Custom anniversary arrangement via WhatsApp" },
  { id: 4, date: "22 May 2025", customer: "Maya Rahman", type: "Bouquet", amount: "675.000", notes: "Blush Garden — same day delivery" },
  { id: 5, date: "21 May 2025", customer: "Sari Anggraini", type: "Event", amount: "1.300.000", notes: "2 tickets — Floral Table Arrangement" },
];

function ManualSaleModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (transaction: Transaction) => void;
}) {
  const [customer, setCustomer] = useState("");
  const [type, setType] = useState<Transaction["type"]>("Bouquet");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      id: Date.now(),
      date: "Today",
      customer,
      type,
      amount,
      notes: notes || "Manual WhatsApp order",
    });
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal compact-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="admin-eyebrow">MANUAL ORDER</span>
            <h2>Record Manual Sale</h2>
            <p>Log an order received through WhatsApp or an offline channel.</p>
          </div>
          <button type="button" onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="full">
              Customer Name
              <input required value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Enter customer name" />
            </label>
            <label>
              Order Type
              <select value={type} onChange={(e) => setType(e.target.value as Transaction["type"])}>
                <option>Bouquet</option>
                <option>Custom</option>
                <option>Event</option>
              </select>
            </label>
            <label>
              Amount (Rp)
              <input required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="850.000" />
            </label>
            <label className="full">
              Notes
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Order details or delivery notes" />
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>
              Cancel
            </button>
            <button className="primary-button" type="submit">
              Record Sale
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function SalesReportPage() {
  const [period, setPeriod] = useState("May 2025");
  const [transactions, setTransactions] = useState(initialTransactions);
  const [showModal, setShowModal] = useState(false);
  const [orderType, setOrderType] = useState("All Order Types");

  const stats = [
    { label: "Catalog & Custom Revenue", value: "Rp 34.6M", change: "+14.2% from last month", icon: "catalog" as IconName, tone: "burgundy" },
    { label: "Total Event Revenue", value: "Rp 8.2M", change: "+8.4% from last month", icon: "events" as IconName, tone: "emerald" },
    { label: "Total Completed Orders", value: "126", change: "18 orders this week", icon: "report" as IconName, tone: "gold" },
  ];

  const visibleTransactions = transactions.filter(
    (transaction) => orderType === "All Order Types" || transaction.type === orderType,
  );

  const downloadFile = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportExcel = () => {
    const rows = visibleTransactions
      .map(
        (transaction) => `<tr>
          <td>${transaction.date}</td><td>${transaction.customer}</td>
          <td>${transaction.type}</td><td>Rp ${transaction.amount}</td>
          <td>${transaction.notes}</td>
        </tr>`,
      )
      .join("");
    const workbook = `<html><head><meta charset="UTF-8"></head><body>
      <h2>Kalerose Sales Report — ${period}</h2>
      <table border="1">
        <tr><th>Catalog & Custom Revenue</th><th>Event Revenue</th><th>Completed Orders</th></tr>
        <tr><td>Rp 34.6M</td><td>Rp 8.2M</td><td>126</td></tr>
      </table><br/>
      <table border="1">
        <tr><th>Date</th><th>Customer Name</th><th>Order Type</th><th>Amount</th><th>Notes</th></tr>
        ${rows}
      </table>
    </body></html>`;
    downloadFile(
      new Blob([workbook], { type: "application/vnd.ms-excel;charset=utf-8" }),
      `kalerose-sales-${period.toLowerCase().replace(" ", "-")}.xls`,
    );
  };

  const exportPdf = () => {
    const clean = (text: string) =>
      text
        .normalize("NFKD")
        .replace(/[^\x20-\x7E]/g, "-")
        .replace(/\\/g, "\\\\")
        .replace(/\(/g, "\\(")
        .replace(/\)/g, "\\)");
    const lines = [
      `Period: ${period}`,
      `Order type: ${orderType}`,
      "",
      "SUMMARY",
      "Catalog & Custom Revenue: Rp 34.6M",
      "Event Revenue: Rp 8.2M",
      "Completed Orders: 126",
      "",
      "TRANSACTION HISTORY",
      ...visibleTransactions.flatMap((transaction) => [
        `${transaction.date} | ${transaction.customer} | ${transaction.type} | Rp ${transaction.amount}`,
        `  ${transaction.notes}`,
      ]),
    ];
    const stream = [
      "BT",
      "/F1 17 Tf",
      "50 790 Td",
      `(${clean("KALEROSE SALES REPORT")}) Tj`,
      "/F1 10 Tf",
      ...lines.flatMap((line, index) => [`0 ${index === 0 ? -26 : -18} Td`, `(${clean(line)}) Tj`]),
      "ET",
    ].join("\n");
    const objects = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    ];
    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    objects.forEach((object, index) => {
      offsets.push(pdf.length);
      pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    });
    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    offsets.slice(1).forEach((offset) => {
      pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
    });
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    downloadFile(
      new Blob([pdf], { type: "application/pdf" }),
      `kalerose-sales-${period.toLowerCase().replace(" ", "-")}.pdf`,
    );
  };

  return (
    <>
      <Topbar title="Sales Report" subtitle="Monitor revenue and completed transactions.">
        <label className="date-filter">
          <Icon name="calendar" size={17} />
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option>May 2025</option>
            <option>April 2025</option>
            <option>March 2025</option>
          </select>
        </label>
        <button type="button" className="primary-button" onClick={() => setShowModal(true)}>
          <Icon name="plus" size={18} />
          Record Manual Sale
        </button>
      </Topbar>
      <main className="content">
        <section className="stats-grid report-stats">
          {stats.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <div className={`stat-icon ${stat.tone}`}>
                <Icon name={stat.icon} size={21} />
              </div>
              <div className="stat-copy">
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
                <small className="positive">{stat.change}</small>
              </div>
            </article>
          ))}
        </section>
        <section className="panel">
          <div className="panel-head report-head">
            <div>
              <h2>Transaction History</h2>
              <p>Completed catalog, custom, and event transactions for {period}</p>
            </div>
            <div className="report-tools">
              <select
                className="select-filter order-filter"
                value={orderType}
                onChange={(e) => setOrderType(e.target.value)}
              >
                <option>All Order Types</option>
                <option>Bouquet</option>
                <option>Custom</option>
                <option>Event</option>
              </select>
              <button type="button" className="export-button" onClick={exportPdf}>
                <Icon name="download" size={15} />
                PDF
              </button>
              <button type="button" className="export-button" onClick={exportExcel}>
                <Icon name="download" size={15} />
                Excel
              </button>
              <span className="report-total">Total · Rp 42.8M</span>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Customer Name</th>
                  <th>Order Type</th>
                  <th>Amount</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {visibleTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="medium">{transaction.date}</td>
                    <td>
                      <strong>{transaction.customer}</strong>
                    </td>
                    <td>
                      <span className={`order-type ${transaction.type.toLowerCase()}`}>
                        {transaction.type}
                      </span>
                    </td>
                    <td>
                      <strong>Rp {transaction.amount}</strong>
                    </td>
                    <td className="transaction-note">{transaction.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <p>
              Showing <strong>{visibleTransactions.length}</strong> of{" "}
              <strong>{transactions.length}</strong> completed transactions
            </p>
            <div>
              <button type="button" disabled>Previous</button>
              <button type="button">Next</button>
            </div>
          </div>
        </section>
      </main>
      {showModal && (
        <ManualSaleModal
          onClose={() => setShowModal(false)}
          onSave={(transaction) => {
            setTransactions((items) => [transaction, ...items]);
            setShowModal(false);
          }}
        />
      )}
    </>
  );
}