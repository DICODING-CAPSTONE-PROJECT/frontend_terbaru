import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Loader2,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../../services/api";

type MonthlyItem = {
  month: string;
  label: string;
  revenue: number;
  transactions: number;
  flower_revenue: number;
  shipping_fee: number;
};

type TopProduct = {
  product_name: string;
  total_sold: number;
  total_revenue: number;
};

const numberFmt = new Intl.NumberFormat("id-ID");
const rupiahFmt = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const compactRupiah = (value: number) => {
  if (value >= 1_000_000_000) return `Rp${(value / 1_000_000_000).toFixed(1)} M`;
  if (value >= 1_000_000) return `Rp${(value / 1_000_000).toFixed(0)} jt`;
  return `Rp${numberFmt.format(value)}`;
};

const monthLabel = (month: string) => {
  const names = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const index = Number(month.split("-")[1]) - 1;
  return names[index] ?? month;
};

export function SalesAnalyticsPanel() {
  const [monthlySales, setMonthlySales] = useState<MonthlyItem[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
        const [summaryRes, monthlyRes, topRes] = await Promise.all([
          api.get("/dashboard/summary"),
          api.get("/dashboard/revenue/monthly"),
          api.get("/dashboard/top-products", { params: { limit: 5 } }),
        ]);

        const s = summaryRes.data?.data ?? {};
        setSummary({
          totalRevenue: Number(s.totalRevenue) || 0,
          totalOrders: Number(s.totalOrders) || 0,
          averageOrderValue: Number(s.averageOrderValue) || 0,
        });

        const rawMonthly = monthlyRes.data?.data ?? [];
        setMonthlySales(
          rawMonthly.map((item: {
            month: string;
            total_revenue: number;
            total_orders: number;
            flower_revenue?: number;
            total_shipping_fee?: number;
          }) => ({
            month: item.month,
            label: monthLabel(item.month),
            revenue: Number(item.total_revenue) || 0,
            transactions: Number(item.total_orders) || 0,
            flower_revenue: Number(item.flower_revenue) || 0,
            shipping_fee: Number(item.total_shipping_fee) || 0,
          }))
        );

        setTopProducts(topRes.data?.data ?? []);
      } catch (err) {
        console.error("SalesAnalyticsPanel error:", err);
        setError("Gagal memuat data analitik penjualan.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const { peakMonth, latestMonth, monthlyGrowth } = useMemo(() => {
    if (!monthlySales.length) {
      return { peakMonth: null, latestMonth: null, monthlyGrowth: null };
    }
    const peak = monthlySales.reduce((best, cur) =>
      cur.revenue > best.revenue ? cur : best
    );
    const latest = monthlySales[monthlySales.length - 1];
    const prev = monthlySales.length >= 2 ? monthlySales[monthlySales.length - 2] : null;
    const growth =
      prev && prev.revenue > 0
        ? ((latest.revenue - prev.revenue) / prev.revenue) * 100
        : null;
    return { peakMonth: peak, latestMonth: latest, monthlyGrowth: growth };
  }, [monthlySales]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border p-10 text-sm text-gray-500">
        <Loader2 size={18} className="animate-spin" />
        Memuat analitik penjualan...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Total Pendapatan", value: rupiahFmt.format(summary.totalRevenue), icon: Wallet },
          { title: "Total Transaksi", value: numberFmt.format(summary.totalOrders), icon: ShoppingBag },
          { title: "Average Order Value", value: rupiahFmt.format(summary.averageOrderValue), icon: BarChart3 },
          { title: "Periode Tercatat", value: `${monthlySales.length} bulan`, icon: CalendarDays },
        ].map(({ title, value, icon: Icon }) => (
          <article key={title} className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{title}</p>
              <Icon size={18} className="text-[#986573]" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-gray-900">{value}</p>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Tren Pendapatan Bulanan</h3>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlySales}>
              <defs>
                <linearGradient id="kaleroseRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A36D59" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="#A36D59" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#E8DCD5" strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} width={66} tick={{ fontSize: 11 }} tickFormatter={compactRupiah} />
              <Tooltip formatter={(val) => rupiahFmt.format(Number(val ?? 0))} />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Pendapatan"
                stroke="#A36D59"
                strokeWidth={3}
                fill="url(#kaleroseRev)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Volume Transaksi per Bulan</h3>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySales}>
                <CartesianGrid vertical={false} stroke="#E8DCD5" strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="transactions" name="Transaksi" fill="#A36D59" radius={[5, 5, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Business Insights</h3>
            <TrendingUp size={18} className="text-[#986573]" />
          </div>
          <div className="space-y-3 text-sm">
            {peakMonth && (
              <div className="rounded-xl bg-[#FAF6F4] p-4">
                <p className="font-semibold">Pendapatan Tertinggi</p>
                <p className="mt-1 text-gray-600">
                  {peakMonth.month}: {rupiahFmt.format(peakMonth.revenue)} ({numberFmt.format(peakMonth.transactions)} transaksi).
                </p>
              </div>
            )}
            {latestMonth && (
              <div className="rounded-xl bg-[#FAF6F4] p-4">
                <p className="font-semibold">Periode Terakhir</p>
                <p className="mt-1 text-gray-600">
                  {latestMonth.month}: {rupiahFmt.format(latestMonth.revenue)} ({numberFmt.format(latestMonth.transactions)} transaksi).
                </p>
              </div>
            )}
            {monthlyGrowth !== null && (
              <div className="rounded-xl bg-[#FAF6F4] p-4">
                <p className="font-semibold">Pertumbuhan Bulanan</p>
                <p className="mt-1 text-gray-600">
                  {monthlyGrowth >= 0 ? "Naik" : "Turun"} {Math.abs(monthlyGrowth).toFixed(1)}% dibanding bulan sebelumnya.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Top 5 Produk Terlaris</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="py-2 pr-4">Produk</th>
                <th className="py-2 pr-4">Terjual</th>
                <th className="py-2">Total Omzet</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p) => (
                <tr key={p.product_name} className="border-b last:border-0">
                  <td className="py-3 pr-4 font-medium">{p.product_name}</td>
                  <td className="py-3 pr-4">{numberFmt.format(p.total_sold)}</td>
                  <td className="py-3">{rupiahFmt.format(p.total_revenue)}</td>
                </tr>
              ))}
              {topProducts.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-6 text-center text-gray-400">
                    Belum ada data produk terjual.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}