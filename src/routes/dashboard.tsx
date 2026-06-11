import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, CartesianGrid,
} from "recharts";
import * as XLSX from "xlsx";
import { DollarSign, Ticket, Users, TrendingUp, RefreshCw, Download, LogOut, Search, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatEGP, formatDateShort } from "@/lib/format";
import { supabase } from "@/integrations/supabase/client";
import {
  checkMyRole,
  adminListBookings, adminListPassengers, adminListDrivers,
  adminCreateDriver, adminDeleteDriver,
} from "@/lib/admin.functions";
import {
  getMyDriver, driverListRides, driverCreateRide, driverDeleteRide, driverUpdateLine, driverStats,
  type DriverRow,
} from "@/lib/driver.functions";
import { passengerStats } from "@/lib/bookings.functions";
import { NotificationBell } from "@/components/NotificationBell";
import { GOVERNORATES, locationsByGovernorate } from "@/data/egypt";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

const COLORS = ["#1E40AF", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4", "#EC4899"];

interface BookingRecord {
  id: string;
  user_id?: string | null;
  ride_date: string;
  passenger_name: string;
  passenger_phone: string;
  seats: string;
  seats_count: number;
  total: number;
  status: string;
  payment_method?: string;
  payment_status?: string;
  created_at: string;
  rides: { from_location: string; to_location: string; departure_time: string; price: number } | null;
}

function DashboardPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDriver, setIsDriver] = useState(false);
  const [userId, setUserId] = useState<string>("");
  const checkRole = useServerFn(checkMyRole);
  const myDriver = useServerFn(getMyDriver);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        navigate({ to: "/login", search: { redirect: "/dashboard" } });
        return;
      }
      setUserId(data.session.user.id);
      Promise.all([checkRole(), myDriver()]).then(([r, d]) => {
        setIsAdmin(r.isAdmin);
        setIsDriver(!!d.driver);
        setReady(true);
      });
    });
  }, [navigate, checkRole, myDriver]);

  const handleLogout = async () => { await supabase.auth.signOut(); navigate({ to: "/login" }); };

  if (!ready) return <div className="container mx-auto px-4 py-16 text-center text-muted-foreground">جاري التحميل...</div>;

  if (isAdmin) return <AdminPanel onLogout={handleLogout} userId={userId} />;

  if (isDriver) return <DriverPanel onLogout={handleLogout} userId={userId} />;

  return <PassengerPanel onLogout={handleLogout} userId={userId} />;
}

function PassengerPanel({ onLogout, userId }: { onLogout: () => void; userId: string }) {
  const navigate = useNavigate();
  const stats = useServerFn(passengerStats);
  const statsQ = useQuery({ queryKey: ["passenger-stats"], queryFn: () => stats() });

  const bookings = (statsQ.data?.bookings ?? []) as BookingRecord[];
  const spent = statsQ.data?.spent ?? 0;
  const seats = statsQ.data?.seats ?? 0;
  const count = statsQ.data?.count ?? 0;

  return (
    <div className="container mx-auto px-4 py-8 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-3xl font-extrabold">لوحة الراكب</h1>
        <div className="flex gap-2">
          {userId && <NotificationBell userId={userId} />}
          <Button variant="outline" onClick={() => statsQ.refetch()}><RefreshCw className="h-4 w-4 ms-2" />تحديث</Button>
          <Button onClick={() => navigate({ to: "/" })}><Plus className="h-4 w-4 ms-2" />احجز رحلة</Button>
          <Button variant="ghost" onClick={onLogout}><LogOut className="h-4 w-4 ms-2" />خروج</Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <KPI icon={<Ticket />} label="عدد حجوزاتي" value={String(count)} />
        <KPI icon={<Users />} label="عدد المقاعد" value={String(seats)} />
        <KPI icon={<DollarSign />} label="إجمالي مصاريفي" value={formatEGP(spent)} />
      </div>

      <Card className="p-4">
        <h3 className="font-bold mb-4">حجوزاتي</h3>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>من ← إلى</TableHead><TableHead>التاريخ</TableHead>
              <TableHead>المقاعد</TableHead><TableHead>الإجمالي</TableHead><TableHead>الدفع</TableHead><TableHead>الحالة</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {bookings.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">لا توجد حجوزات بعد</TableCell></TableRow>
              ) : bookings.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>{b.rides ? `${b.rides.from_location} ← ${b.rides.to_location}` : "—"}</TableCell>
                  <TableCell>{formatDateShort(b.ride_date)}</TableCell>
                  <TableCell>{b.seats}</TableCell>
                  <TableCell className="font-semibold text-primary">{formatEGP(Number(b.total))}</TableCell>
                  <TableCell><PaymentBadge method={b.payment_method} status={b.payment_status} /></TableCell>
                  <TableCell>{b.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}


function AdminPanel({ onLogout, userId }: { onLogout: () => void; userId: string }) {
  const listB = useServerFn(adminListBookings);
  const listP = useServerFn(adminListPassengers);
  const listD = useServerFn(adminListDrivers);

  const bookingsQ = useQuery({ queryKey: ["admin-bookings"], queryFn: () => listB() });
  const passengersQ = useQuery({ queryKey: ["admin-passengers"], queryFn: () => listP() });
  const driversQ = useQuery({ queryKey: ["admin-drivers"], queryFn: () => listD() });

  const bookings: BookingRecord[] = (bookingsQ.data?.bookings ?? []) as BookingRecord[];
  const passengers = passengersQ.data?.passengers ?? [];
  const drivers = driversQ.data?.drivers ?? [];

  const [search, setSearch] = useState("");
  const filteredBookings = useMemo(() => {
    if (!search) return bookings;
    const q = search.toLowerCase();
    return bookings.filter((b) =>
      b.passenger_name.toLowerCase().includes(q) ||
      b.passenger_phone.includes(q) ||
      b.id.toLowerCase().includes(q),
    );
  }, [bookings, search]);

  const totalRevenue = bookings.reduce((a, b) => a + Number(b.total), 0);
  const totalPassengers = bookings.reduce((a, b) => a + b.seats_count, 0);
  const avgTicket = bookings.length ? totalRevenue / bookings.length : 0;

  const topRoutes = useMemo(() => {
    const map = new Map<string, number>();
    bookings.forEach((b) => {
      if (!b.rides) return;
      const k = `${b.rides.from_location} ← ${b.rides.to_location}`;
      map.set(k, (map.get(k) || 0) + 1);
    });
    return Array.from(map.entries()).map(([route, count]) => ({ route, count })).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [bookings]);

  const salesByDay = useMemo(() => {
    const days = new Map<string, number>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      days.set(d.toISOString().slice(0, 10), 0);
    }
    bookings.forEach((b) => {
      const d = (b.created_at || "").slice(0, 10);
      if (days.has(d)) days.set(d, (days.get(d) || 0) + Number(b.total));
    });
    return Array.from(days.entries()).map(([date, total]) => ({ date: date.slice(5), total }));
  }, [bookings]);

  const byRoute = useMemo(() => {
    const map = new Map<string, number>();
    bookings.forEach((b) => {
      if (!b.rides) return;
      const k = `${b.rides.from_location} ← ${b.rides.to_location}`;
      map.set(k, (map.get(k) || 0) + b.seats_count);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [bookings]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredBookings.map((b) => ({
      رقم_الحجز: b.id.slice(0, 8),
      الاسم: b.passenger_name,
      الموبايل: b.passenger_phone,
      من: b.rides?.from_location ?? "",
      إلى: b.rides?.to_location ?? "",
      التاريخ: b.ride_date,
      المقاعد: b.seats,
      الإجمالي: Number(b.total),
      تاريخ_الحجز: b.created_at,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Bookings");
    XLSX.writeFile(wb, `bookings_${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast.success("تم تصدير الملف");
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-3xl font-extrabold">لوحة التحكم</h1>
        <div className="flex gap-2">
          {userId && <NotificationBell userId={userId} />}
          <Button variant="outline" onClick={() => { bookingsQ.refetch(); passengersQ.refetch(); driversQ.refetch(); }}>
            <RefreshCw className="h-4 w-4 ms-2" /> تحديث
          </Button>
          <Button variant="ghost" onClick={onLogout}><LogOut className="h-4 w-4 ms-2" />خروج</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPI icon={<DollarSign />} label="إجمالي الإيرادات" value={formatEGP(totalRevenue)} />
        <KPI icon={<Ticket />} label="عدد الرحلات المحجوزة" value={String(bookings.length)} />
        <KPI icon={<Users />} label="عدد الركاب" value={String(totalPassengers)} />
        <KPI icon={<TrendingUp />} label="متوسط التذكرة" value={formatEGP(Math.round(avgTicket))} />
        <KPI icon={<Users />} label="مستخدمين مسجّلين" value={String(passengers.length)} />
        <KPI icon={<Users />} label="عدد السواقين" value={String(drivers.length)} />
      </div>


      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="font-bold mb-3">أعلى 5 خطوط سير</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topRoutes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="route" tick={{ fontSize: 10 }} />
              <YAxis />
              <Tooltip />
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
          <h3 className="font-bold mb-3">توزيع المقاعد المحجوزة على الخطوط</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={byRoute} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100}
                label={(e: { name: string; value: number }) => `${e.name}: ${e.value}`}>
                {byRoute.map((_, i) => (<Cell key={i} fill={COLORS[i % COLORS.length]} />))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Tabs defaultValue="bookings">
        <TabsList>
          <TabsTrigger value="bookings">الحجوزات ({bookings.length})</TabsTrigger>
          <TabsTrigger value="passengers">الركاب ({passengers.length})</TabsTrigger>
          <TabsTrigger value="drivers">السواقين ({drivers.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="bookings">
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="font-bold">كل الحجوزات</h3>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="ابحث..." value={search} onChange={(e) => setSearch(e.target.value)} className="ps-3 pe-9 w-56" />
                </div>
                <Button variant="outline" onClick={exportExcel}><Download className="h-4 w-4 ms-2" />تصدير</Button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>رقم</TableHead><TableHead>الاسم</TableHead><TableHead>الموبايل</TableHead>
                  <TableHead>من ← إلى</TableHead><TableHead>التاريخ</TableHead>
                  <TableHead>المقاعد</TableHead><TableHead>الإجمالي</TableHead><TableHead>الدفع</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {filteredBookings.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">لا توجد حجوزات</TableCell></TableRow>
                  ) : filteredBookings.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono text-xs">{b.id.slice(0, 8)}</TableCell>
                      <TableCell>{b.passenger_name}</TableCell>
                      <TableCell dir="ltr">{b.passenger_phone}</TableCell>
                      <TableCell>{b.rides ? `${b.rides.from_location} ← ${b.rides.to_location}` : "—"}</TableCell>
                      <TableCell>{formatDateShort(b.ride_date)}</TableCell>
                      <TableCell>{b.seats}</TableCell>
                      <TableCell className="font-semibold text-primary">{formatEGP(Number(b.total))}</TableCell>
                      <TableCell><PaymentBadge method={b.payment_method} status={b.payment_status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="passengers">
          <Card className="p-4">
            <h3 className="font-bold mb-4">كل الركاب المسجلين</h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>الاسم</TableHead><TableHead>الموبايل</TableHead><TableHead>تاريخ التسجيل</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {passengers.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">لا يوجد ركاب</TableCell></TableRow>
                  ) : passengers.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>{p.full_name || "—"}</TableCell>
                      <TableCell dir="ltr">{p.phone || "—"}</TableCell>
                      <TableCell>{p.created_at ? formatDateShort(p.created_at) : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="drivers">
          <DriversTab drivers={drivers} onChanged={() => driversQ.refetch()} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DriversTab({ drivers, onChanged }: { drivers: Array<{ id: string; full_name: string; phone: string; license_number: string | null; bus_number: string | null; status: string }>; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [license, setLicense] = useState("");
  const [bus, setBus] = useState("");
  const [saving, setSaving] = useState(false);

  const create = useServerFn(adminCreateDriver);
  const del = useServerFn(adminDeleteDriver);

  const onCreate = async () => {
    if (!/^01[0125]\d{8}$/.test(phone)) { toast.error("رقم موبايل غير صحيح"); return; }
    setSaving(true);
    try {
      await create({ data: { full_name: fullName, phone, license_number: license || null, bus_number: bus || null } });
      toast.success("تمت إضافة السواق");
      setOpen(false); setFullName(""); setPhone(""); setLicense(""); setBus("");
      onChanged();
    } catch (e) { toast.error(e instanceof Error ? e.message : "فشل"); }
    finally { setSaving(false); }
  };

  const onDelete = async (id: string) => {
    if (!confirm("متأكد من حذف السواق؟")) return;
    try { await del({ data: { id } }); toast.success("تم الحذف"); onChanged(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "فشل"); }
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold">السواقين</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 ms-2" />إضافة سواق</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>سواق جديد</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>الاسم</Label><Input value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>الموبايل</Label><Input dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" /></div>
              <div className="space-y-1.5"><Label>رقم الرخصة</Label><Input value={license} onChange={(e) => setLicense(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>رقم الميكروباص</Label><Input value={bus} onChange={(e) => setBus(e.target.value)} /></div>
            </div>
            <DialogFooter><Button onClick={onCreate} disabled={saving || !fullName || !phone}>حفظ</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead>الاسم</TableHead><TableHead>الموبايل</TableHead>
            <TableHead>الرخصة</TableHead><TableHead>الميكروباص</TableHead>
            <TableHead>الحالة</TableHead><TableHead></TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {drivers.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">لا يوجد سواقين</TableCell></TableRow>
            ) : drivers.map((d) => (
              <TableRow key={d.id}>
                <TableCell>{d.full_name}</TableCell>
                <TableCell dir="ltr">{d.phone}</TableCell>
                <TableCell>{d.license_number || "—"}</TableCell>
                <TableCell>{d.bus_number || "—"}</TableCell>
                <TableCell>{d.status}</TableCell>
                <TableCell><Button variant="ghost" size="sm" onClick={() => onDelete(d.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}

function PaymentBadge({ method, status }: { method?: string; status?: string }) {
  const online = method === "online";
  const paid = status === "paid";
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
        online ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent-foreground"
      }`}
    >
      {online ? "أونلاين" : "كاش"}
      {paid ? " • مدفوع" : " • غير مدفوع"}
    </span>
  );
}

function KPI({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">{icon}</div>
        <div className="flex-1 min-w-0">
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-lg font-extrabold truncate">{value}</div>
        </div>
      </div>
    </Card>
  );
}

interface DriverRideRow {
  id: string;
  from_location: string;
  to_location: string;
  departure_time: string;
  arrival_time: string;
  duration_min: number;
  price: number;
  total_seats: number;
  active: boolean;
}

function DriverPanel({ onLogout, userId }: { onLogout: () => void; userId: string }) {
  const listRides = useServerFn(driverListRides);
  const stats = useServerFn(driverStats);
  const ridesQ = useQuery({ queryKey: ["driver-rides"], queryFn: () => listRides() });
  const statsQ = useQuery({ queryKey: ["driver-stats"], queryFn: () => stats() });
  const driver = ridesQ.data?.driver as DriverRow | null | undefined;
  const rides = (ridesQ.data?.rides ?? []) as DriverRideRow[];

  const sBookings = (statsQ.data?.bookings ?? []) as BookingRecord[];
  const sRevenue = statsQ.data?.revenue ?? 0;
  const sPassengers = statsQ.data?.passengers ?? 0;
  const sRides = statsQ.data?.ridesCount ?? 0;

  const refetchAll = () => { ridesQ.refetch(); statsQ.refetch(); };

  return (
    <div className="container mx-auto px-4 py-8 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-3xl font-extrabold">لوحة السائق</h1>
        <div className="flex gap-2">
          {userId && <NotificationBell userId={userId} />}
          <Button variant="outline" onClick={refetchAll}><RefreshCw className="h-4 w-4 ms-2" />تحديث</Button>
          <Button variant="ghost" onClick={onLogout}><LogOut className="h-4 w-4 ms-2" />خروج</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI icon={<DollarSign />} label="إجمالي إيراداتي" value={formatEGP(sRevenue)} />
        <KPI icon={<Ticket />} label="حجوزات رحلاتي" value={String(sBookings.length)} />
        <KPI icon={<Users />} label="عدد الركاب" value={String(sPassengers)} />
        <KPI icon={<TrendingUp />} label="عدد رحلاتي" value={String(sRides)} />
      </div>

      <DriverLineCard driver={driver} onChanged={refetchAll} />

      {driver?.line_from && driver?.line_to ? (
        <DriverRidesCard
          driver={driver}
          rides={rides}
          onChanged={refetchAll}
        />
      ) : (
        <Card className="p-6 text-center text-muted-foreground">
          حدّد خط السير الأول علشان تقدر تضيف رحلات.
        </Card>
      )}

      <Card className="p-4">
        <h3 className="font-bold mb-4">حجوزات رحلاتي</h3>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>الاسم</TableHead><TableHead>الموبايل</TableHead>
              <TableHead>من ← إلى</TableHead><TableHead>التاريخ</TableHead>
              <TableHead>المقاعد</TableHead><TableHead>الإجمالي</TableHead><TableHead>الدفع</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {sBookings.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">لا توجد حجوزات بعد</TableCell></TableRow>
              ) : sBookings.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>{b.passenger_name}</TableCell>
                  <TableCell dir="ltr">{b.passenger_phone}</TableCell>
                  <TableCell>{b.rides ? `${b.rides.from_location} ← ${b.rides.to_location}` : "—"}</TableCell>
                  <TableCell>{formatDateShort(b.ride_date)}</TableCell>
                  <TableCell>{b.seats}</TableCell>
                  <TableCell className="font-semibold text-primary">{formatEGP(Number(b.total))}</TableCell>
                  <TableCell><PaymentBadge method={b.payment_method} status={b.payment_status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

function DriverLineCard({ driver, onChanged }: { driver: DriverRow | null | undefined; onChanged: () => void }) {
  const update = useServerFn(driverUpdateLine);
  const [gov, setGov] = useState(driver?.line_governorate ?? "");
  const [from, setFrom] = useState(driver?.line_from ?? "");
  const [to, setTo] = useState(driver?.line_to ?? "");
  const [saving, setSaving] = useState(false);

  const cities = gov ? locationsByGovernorate(gov) : [];

  const onSave = async () => {
    if (!gov || !from || !to) { toast.error("اختر المحافظة والبداية والنهاية"); return; }
    if (from === to) { toast.error("البداية والنهاية لازم يكونوا مختلفين"); return; }
    setSaving(true);
    try {
      await update({ data: { line_governorate: gov, line_from: from, line_to: to } });
      toast.success("تم حفظ الخط");
      onChanged();
    } catch (e) { toast.error(e instanceof Error ? e.message : "فشل"); }
    finally { setSaving(false); }
  };

  return (
    <Card className="p-4 space-y-3">
      <h3 className="font-bold">خط السير بتاعك</h3>
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label>المحافظة</Label>
          <Select value={gov} onValueChange={(v) => { setGov(v); setFrom(""); setTo(""); }}>
            <SelectTrigger><SelectValue placeholder="المحافظة" /></SelectTrigger>
            <SelectContent>
              {GOVERNORATES.map((g) => (<SelectItem key={g.name} value={g.name}>{g.name}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>من</Label>
          <Select value={from} onValueChange={setFrom} disabled={!gov}>
            <SelectTrigger><SelectValue placeholder="البداية" /></SelectTrigger>
            <SelectContent>
              {cities.map((c) => (<SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>إلى</Label>
          <Select value={to} onValueChange={setTo} disabled={!gov}>
            <SelectTrigger><SelectValue placeholder="النهاية" /></SelectTrigger>
            <SelectContent>
              {cities.map((c) => (<SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button onClick={onSave} disabled={saving}>حفظ الخط</Button>
    </Card>
  );
}

function DriverRidesCard({
  driver, rides, onChanged,
}: { driver: DriverRow; rides: DriverRideRow[]; onChanged: () => void }) {
  const create = useServerFn(driverCreateRide);
  const del = useServerFn(driverDeleteRide);

  const [open, setOpen] = useState(false);
  const [dir, setDir] = useState<"forward" | "back">("forward");
  const [dep, setDep] = useState("08:00");
  const [arr, setArr] = useState("09:00");
  const [duration, setDuration] = useState("60");
  const [price, setPrice] = useState("25");
  const [seats, setSeats] = useState("14");
  const [saving, setSaving] = useState(false);

  const fromLoc = dir === "forward" ? driver.line_from! : driver.line_to!;
  const toLoc = dir === "forward" ? driver.line_to! : driver.line_from!;

  const onCreate = async () => {
    setSaving(true);
    try {
      await create({
        data: {
          from_location: fromLoc,
          to_location: toLoc,
          departure_time: dep,
          arrival_time: arr,
          duration_min: Number(duration),
          price: Number(price),
          total_seats: Number(seats),
        },
      });
      toast.success("تمت إضافة الرحلة");
      setOpen(false);
      onChanged();
    } catch (e) { toast.error(e instanceof Error ? e.message : "فشل"); }
    finally { setSaving(false); }
  };

  const onDelete = async (id: string) => {
    if (!confirm("متأكد من حذف الرحلة؟")) return;
    try { await del({ data: { id } }); toast.success("تم الحذف"); onChanged(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "فشل"); }
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h3 className="font-bold">رحلاتي</h3>
          <p className="text-xs text-muted-foreground">{driver.line_from} ↔ {driver.line_to} ({driver.line_governorate})</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 ms-2" />إضافة رحلة</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>رحلة جديدة على خطك</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>الاتجاه</Label>
                <Select value={dir} onValueChange={(v) => setDir(v as "forward" | "back")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="forward">{driver.line_from} ← {driver.line_to}</SelectItem>
                    <SelectItem value="back">{driver.line_to} ← {driver.line_from}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>وقت القيام</Label><Input type="time" dir="ltr" value={dep} onChange={(e) => setDep(e.target.value)} /></div>
                <div className="space-y-1.5"><Label>وقت الوصول</Label><Input type="time" dir="ltr" value={arr} onChange={(e) => setArr(e.target.value)} /></div>
                <div className="space-y-1.5"><Label>المدة (دقيقة)</Label><Input type="number" min={5} value={duration} onChange={(e) => setDuration(e.target.value)} /></div>
                <div className="space-y-1.5"><Label>السعر (ج)</Label><Input type="number" min={1} value={price} onChange={(e) => setPrice(e.target.value)} /></div>
                <div className="space-y-1.5"><Label>عدد المقاعد</Label><Input type="number" min={1} max={14} value={seats} onChange={(e) => setSeats(e.target.value)} /></div>
              </div>
            </div>
            <DialogFooter><Button onClick={onCreate} disabled={saving}>حفظ</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead>من ← إلى</TableHead><TableHead>القيام</TableHead><TableHead>الوصول</TableHead>
            <TableHead>السعر</TableHead><TableHead>المقاعد</TableHead><TableHead></TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rides.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">لا توجد رحلات</TableCell></TableRow>
            ) : rides.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.from_location} ← {r.to_location}</TableCell>
                <TableCell dir="ltr">{r.departure_time}</TableCell>
                <TableCell dir="ltr">{r.arrival_time}</TableCell>
                <TableCell className="font-semibold text-primary">{formatEGP(Number(r.price))}</TableCell>
                <TableCell>{r.total_seats}</TableCell>
                <TableCell><Button variant="ghost" size="sm" onClick={() => onDelete(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}

