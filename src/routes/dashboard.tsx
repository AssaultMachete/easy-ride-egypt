import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from "recharts";
import * as XLSX from "xlsx";
import {
  DollarSign,
  Ticket,
  Users,
  TrendingUp,
  RefreshCw,
  Download,
  LogOut,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { isAdminAuthed, logoutAdmin } from "@/lib/auth";
import { listBookings, type BookingRow } from "@/lib/bookings.functions";
import { GOVERNORATES } from "@/data/governorates";
import { formatEGP, formatDateShort } from "@/lib/format";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

const COLORS = ["#1E40AF", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4", "#EC4899"];

function DashboardPage() {
  const navigate = useNavigate();
  const list = useServerFn(listBookings);
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isAdminAuthed()) {
      navigate({ to: "/login" });
    } else {
      setAuthed(true);
    }
  }, [navigate]);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["bookings"],
    queryFn: () => list(),
    enabled: authed === true,
  });

  const rows: BookingRow[] = data?.rows ?? [];

  // Filters
  const [search, setSearch] = useState("");
  const [govFilter, setGovFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("");

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !r.name.toLowerCase().includes(q) &&
          !r.phone.includes(q) &&
          !r.bookingId.toLowerCase().includes(q)
        )
          return false;
      }
      if (govFilter !== "all" && r.from !== govFilter && r.to !== govFilter) return false;
      if (dateFilter && r.date !== dateFilter) return false;
      return true;
    });
  }, [rows, search, govFilter, dateFilter]);

  // KPIs
  const totalRevenue = rows.reduce((a, r) => a + r.total, 0);
  const totalBookings = rows.length;
  const totalPassengers = rows.reduce((a, r) => a + (r.seats ? r.seats.split(",").length : 0), 0);
  const avgTicket = totalBookings ? totalRevenue / totalBookings : 0;

  // Top 5 routes
  const topRoutes = useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((r) => {
      const k = `${r.from} ← ${r.to}`;
      map.set(k, (map.get(k) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([route, count]) => ({ route, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [rows]);

  // Sales last 30 days
  const salesByDay = useMemo(() => {
    const days = new Map<string, number>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.set(d.toISOString().slice(0, 10), 0);
    }
    rows.forEach((r) => {
      const d = (r.bookedAt || "").slice(0, 10);
      if (days.has(d)) days.set(d, (days.get(d) || 0) + r.total);
    });
    return Array.from(days.entries()).map(([date, total]) => ({
      date: date.slice(5),
      total,
    }));
  }, [rows]);

  // Pie by company
  const byCompany = useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((r) => map.set(r.company, (map.get(r.company) || 0) + 1));
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [rows]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Bookings");
    XLSX.writeFile(wb, `bookings_${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast.success("تم تصدير الملف");
  };

  const handleRefresh = async () => {
    await refetch();
    toast.success("تم تحديث البيانات");
  };

  const handleLogout = () => {
    logoutAdmin();
    navigate({ to: "/login" });
  };

  if (authed !== true) return null;

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-3xl font-extrabold">لوحة التحكم</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 ms-2 ${isFetching ? "animate-spin" : ""}`} />
            تحديث البيانات
          </Button>
          <Button variant="ghost" onClick={handleLogout}>
            <LogOut className="h-4 w-4 ms-2" />
            خروج
          </Button>
        </div>
      </div>

      {data?.error && (
        <Card className="p-4 bg-destructive/10 text-destructive text-sm">{data.error}</Card>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI icon={<DollarSign />} label="إجمالي الإيرادات" value={formatEGP(totalRevenue)} />
        <KPI icon={<Ticket />} label="إجمالي الحجوزات" value={String(totalBookings)} />
        <KPI icon={<Users />} label="عدد الركاب" value={String(totalPassengers)} />
        <KPI icon={<TrendingUp />} label="متوسط سعر التذكرة" value={formatEGP(Math.round(avgTicket))} />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="font-bold mb-3">أعلى 5 خطوط سير</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topRoutes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="route" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip
                formatter={(v: number) => [`${v} حجز`, "العدد"]}
                labelFormatter={(l) => `الخط: ${l}`}
              />
              <Bar dataKey="count" fill="#1E40AF" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-4">
          <h3 className="font-bold mb-3">المبيعات خلال آخر 30 يوم</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={salesByDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip formatter={(v: number) => [formatEGP(v), "المبيعات"]} />
              <Line type="monotone" dataKey="total" stroke="#10B981" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-4 lg:col-span-2">
          <h3 className="font-bold mb-3">توزيع الحجوزات حسب شركة النقل</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={byCompany}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={(e: { name: string; value: number }) => `${e.name}: ${e.value}`}
              >
                {byCompany.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number, n) => [`${v} حجز`, n]} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Table */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="font-bold">كل الحجوزات</h3>
          <Button variant="outline" onClick={exportExcel}>
            <Download className="h-4 w-4 ms-2" />
            تصدير Excel
          </Button>
        </div>
        <div className="grid md:grid-cols-3 gap-2 mb-4">
          <div className="relative">
            <Search className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="ابحث بالاسم أو الموبايل أو رقم الحجز"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ps-3 pe-9"
            />
          </div>
          <Select value={govFilter} onValueChange={setGovFilter}>
            <SelectTrigger>
              <SelectValue placeholder="فلتر المحافظة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل المحافظات</SelectItem>
              {GOVERNORATES.map((g) => (
                <SelectItem key={g.name} value={g.name}>
                  {g.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رقم الحجز</TableHead>
                <TableHead>الاسم</TableHead>
                <TableHead>الموبايل</TableHead>
                <TableHead>من → إلى</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>المقاعد</TableHead>
                <TableHead>الشركة</TableHead>
                <TableHead>الإجمالي</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                    جاري التحميل...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                    لا توجد حجوزات
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.bookingId}>
                    <TableCell className="font-mono text-xs">{r.bookingId}</TableCell>
                    <TableCell>{r.name}</TableCell>
                    <TableCell dir="ltr">{r.phone}</TableCell>
                    <TableCell>
                      {r.from} ← {r.to}
                    </TableCell>
                    <TableCell>{r.date ? formatDateShort(r.date) : "—"}</TableCell>
                    <TableCell>{r.seats}</TableCell>
                    <TableCell>{r.company}</TableCell>
                    <TableCell className="font-semibold text-primary">
                      {formatEGP(r.total)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

function KPI({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-lg font-extrabold truncate">{value}</div>
        </div>
      </div>
    </Card>
  );
}
