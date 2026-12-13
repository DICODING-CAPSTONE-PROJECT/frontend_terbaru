import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Download, FileSpreadsheet, FileText, Info, Loader2 } from "lucide-react";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import api from "../../services/api";

type Sale = {
  month: string;
  revenue: number;
  transactions: number;
};

type OverallSummary = {
  total_revenue: number;
  total_transactions: number;
};

const currency = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

const fmt = (n: number) => new Intl.NumberFormat("id-ID").format(n);

const monthName = (month: string) => {
  if (!month || !month.includes("-")) return "-";
  const [year, mm] = month.split("-").map(Number);
  if (!year || !mm) return month;
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, mm - 1, 1));
};

function ReportSelect({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border px-4 py-3 pr-12 outline-none focus:ring-2"
        style={{
          background: "transparent",
          borderColor: "#D9BFC3",
        }}
      >
        {children}
      </select>
      <ChevronDown
        size={18}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
        style={{ color: "#986573" }}
      />
    </div>
  );
}

export function SalesReports() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [overallSummary, setOverallSummary] = useState<OverallSummary>({
    total_revenue: 0,
    total_transactions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [month, setMonth] = useState("");

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [monthlyRes, summaryRes] = await Promise.all([
          api.get("/dashboard/revenue/monthly"),
          api.get("/dashboard/summary"),
        ]);

        const rawMonthly = monthlyRes.data?.data ?? [];
        const mappedSales: Sale[] = rawMonthly
          .map((item: { month: string; total_revenue: number; total_orders: number }) => ({
            month: item.month,
            revenue: Number(item.total_revenue) || 0,
            transactions: Number(item.total_orders) || 0,
          }))
          .sort((a: Sale, b: Sale) => a.month.localeCompare(b.month));

        setSales(mappedSales);

        const summaryData = summaryRes.data?.data ?? {};
        setOverallSummary({
          total_revenue: Number(summaryData.totalRevenue ?? summaryData.total_revenue) || 0,
          total_transactions: Number(summaryData.totalOrders ?? summaryData.total_orders) || 0,
        });

        if (mappedSales.length > 0) {
          const latest = mappedSales[mappedSales.length - 1];
          setYear(latest.month.slice(0, 4));
          setMonth(latest.month);
        }
      } catch (err) {
        console.error("Failed to fetch sales report:", err);
        setError("Gagal memuat data laporan penjualan dari server.");
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, []);

  const years = useMemo(
    () => [...new Set(sales.map((s) => s.month.slice(0, 4)))].sort(),
    [sales]
  );

  const monthsInYear = useMemo(
    () => sales.filter((s) => s.month.startsWith(year)),
    [sales, year]
  );

  const rows = useMemo(
    () =>
      period === "monthly"
        ? sales.filter((s) => s.month === month)
        : sales.filter((s) => s.month.startsWith(year)),
    [sales, period, month, year]
  );

  const revenue = rows.reduce((sum, s) => sum + s.revenue, 0);
  const transactions = rows.reduce((sum, s) => sum + s.transactions, 0);
  const aov = transactions ? revenue / transactions : 0;

  const datedRevenue = sales.reduce((sum, s) => sum + s.revenue, 0);
  const datedTransactions = sales.reduce((sum, s) => sum + s.transactions, 0);
  const unallocatedRevenue = Math.max(overallSummary.total_revenue - datedRevenue, 0);
  const unallocatedTransactions = Math.max(
    overallSummary.total_transactions - datedTransactions,
    0
  );

  const periodLabel = period === "monthly" ? monthName(month) : `Tahun ${year}`;
  const filename = `KALEROSE_Revenue_${period === "monthly" ? month || "all" : year}`;

  const tableRows = rows.map((s) => ({
    Periode: monthName(s.month),
    "Jumlah Transaksi": s.transactions,
    "Revenue (IDR)": s.revenue,
    "AOV (IDR)": s.transactions ? Math.round(s.revenue / s.transactions) : 0,
  }));

  const downloadExcel = () => {
    const wb = XLSX.utils.book_new();

    const summary = [
      ["KALEROSE FLORIST - SALES REVENUE REPORT"],
      ["Periode", periodLabel],
      ["Sumber Data", "Live Database (PostgreSQL)"],
      [],
      ["Revenue (IDR)", revenue],
      ["Jumlah Transaksi", transactions],
      ["Average Order Value (IDR)", Math.round(aov)],
      [],
      ["Catatan Kualitas Data"],
      ["Transaksi tanpa alokasi bulan (seluruh dataset)", unallocatedTransactions],
      ["Revenue tanpa alokasi bulan (IDR)", unallocatedRevenue],
      ["Transaksi tersebut tidak dimasukkan ke rekap bulanan/tahunan."],
      ["Sebagian tanggal pada data historis merupakan hasil inferensi."],
      [],
      ["Prepared / Acknowledged by", "Asya Rinjani"],
      ["Signature", "Pending signature attachment"],
    ];

    const wsSummary = XLSX.utils.aoa_to_sheet(summary);
    wsSummary["!cols"] = [{ wch: 55 }, { wch: 35 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

    const wsMonthly = XLSX.utils.json_to_sheet(
      tableRows.length
        ? tableRows
        : [{ Periode: "Tidak ada data pada periode ini" }]
    );
    wsMonthly["!cols"] = [{ wch: 24 }, { wch: 22 }, { wch: 24 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(wb, wsMonthly, "Monthly Breakdown");

    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  const downloadPDF = () => {
    const pdf = new jsPDF();

    pdf.setFillColor(150, 93, 105);
    pdf.rect(0, 0, 210, 30, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(19);
    pdf.text("KALEROSE", 15, 18);
    pdf.setFontSize(9);
    pdf.text("SALES REVENUE REPORT", 150, 18);

    pdf.setTextColor(69, 48, 43);
    pdf.setFontSize(15);
    pdf.text(periodLabel, 15, 44);
    pdf.setFontSize(9);
    pdf.setTextColor(130, 85, 85);
    pdf.text("Live Database | Historical & Active Transactions", 15, 51);

    pdf.setTextColor(69, 48, 43);
    pdf.setFontSize(11);
    pdf.text(`Total Revenue: ${currency(revenue)}`, 15, 66);
    pdf.text(`Total Transactions: ${fmt(transactions)}`, 15, 74);
    pdf.text(`Average Order Value: ${currency(aov)}`, 15, 82);

    pdf.setFont("helvetica", "bold");
    pdf.text("Monthly Breakdown", 15, 99);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);

    let y = 109;
    pdf.text("Period", 15, y);
    pdf.text("Transactions", 90, y);
    pdf.text("Revenue (IDR)", 135, y);
    y += 4;
    pdf.line(15, y, 195, y);
    y += 7;

    for (const row of rows) {
      if (y > 258) {
        pdf.addPage();
        y = 20;
      }
      pdf.text(monthName(row.month), 15, y);
      pdf.text(fmt(row.transactions), 90, y);
      pdf.text(currency(row.revenue), 135, y);
      y += 9;
    }

    if (rows.length === 0) {
      pdf.text("No monthly data available.", 15, y);
      y += 12;
    }

    if (y > 230) {
      pdf.addPage();
      y = 20;
    }

    y += 8;
    pdf.setFont("helvetica", "bold");
    pdf.text("Data Quality Notes", 15, y);
    y += 8;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);

    const notes = [
      `Unallocated transactions (entire dataset): ${fmt(unallocatedTransactions)}`,
      `Unallocated revenue (entire dataset): ${currency(unallocatedRevenue)}`,
      "Unallocated records are excluded from monthly/yearly reports.",
      "Some historical month values are based on inferred dates.",
    ];
    for (const note of notes) {
      pdf.text(note, 15, y);
      y += 7;
    }

    if (y > 230) {
      pdf.addPage();
      y = 25;
    }

    y += 18;
    pdf.setTextColor(69, 48, 43);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text("Prepared / Acknowledged by,", 140, y);
    y += 32;
    pdf.setFont("helvetica", "bold");
    pdf.text("Asya Rinjani", 140, y);
    pdf.setLineWidth(0.3);
    pdf.line(140, y + 2, 185, y + 2);

    pdf.save(`${filename}.pdf`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border p-10 text-sm opacity-70">
        <Loader2 size={18} className="animate-spin" />
        Memuat data laporan penjualan...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border bg-white p-6 shadow-sm" style={{ borderColor: "#DCC5C5" }}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Revenue Report Generator</h2>
            <p className="mt-1 text-sm opacity-70">
              Download monthly and annual sales performance reports.
            </p>
          </div>
          <span
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={{ background: "#E8F3EC", color: "#2D6A4F" }}
          >
            Live Database
          </span>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Report Period</span>
            <ReportSelect
              value={period}
              onChange={(value) => setPeriod(value as "monthly" | "yearly")}
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </ReportSelect>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Year</span>
            <ReportSelect
              value={year}
              onChange={(next) => {
                setYear(next);
                const filtered = sales.filter((s) => s.month.startsWith(next));
                setMonth(filtered[filtered.length - 1]?.month ?? "");
            }}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </ReportSelect>
          </label>

          {period === "monthly" && (
            <label className="flex flex-col gap-2 text-sm">
              <span className="font-medium">Month</span>
              <ReportSelect value={month} onChange={setMonth}>
                {monthsInYear.map((s) => (
                  <option key={s.month} value={s.month}>
                    {monthName(s.month)}
                  </option>
                ))}
              </ReportSelect>
            </label>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["Total Revenue", currency(revenue)],
          ["Total Transactions", fmt(transactions)],
          ["Average Order Value", currency(aov)],
        ].map(([label, value]) => (
          <article key={label} className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm opacity-65">{label}</p>
            <p className="mt-3 text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </div>

      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Download Report</h3>
        <p className="mt-1 text-sm opacity-70">Selected period: {periodLabel}</p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={downloadExcel}
            disabled={!rows.length}
            className="flex items-center gap-2 rounded-xl px-5 py-3 font-medium text-white disabled:opacity-40"
            style={{ background: "#617B69" }}
          >
            <FileSpreadsheet size={18} />
            <Download size={16} />
            Download Excel
          </button>

          <button
            type="button"
            onClick={downloadPDF}
            disabled={!rows.length}
            className="flex items-center gap-2 rounded-xl px-5 py-3 font-medium text-white disabled:opacity-40"
            style={{ background: "#986573" }}
          >
            <FileText size={18} />
            <Download size={16} />
            Download PDF
          </button>
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Monthly Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-3 pr-4">Month</th>
                <th className="py-3 pr-4">Transactions</th>
                <th className="py-3 pr-4">Revenue</th>
                <th className="py-3">AOV</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.month} className="border-b last:border-0">
                  <td className="py-3 pr-4">{monthName(s.month)}</td>
                  <td className="py-3 pr-4">{fmt(s.transactions)}</td>
                  <td className="py-3 pr-4">{currency(s.revenue)}</td>
                  <td className="py-3">
                    {currency(s.transactions ? s.revenue / s.transactions : 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border bg-white p-4 text-sm shadow-sm">
        <Info size={19} className="mt-0.5 shrink-0" />
        <p className="opacity-75">
          Data quality: {fmt(unallocatedTransactions)} transactions (
          {currency(unallocatedRevenue)}) are not allocated to a month and are
          excluded from period reports. Some historical monthly dates were
          inferred from source documents.
        </p>
      </div>
    </section>
  );
}