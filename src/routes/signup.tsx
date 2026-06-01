import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { UserPlus, Loader2, Bus, User } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { GOVERNORATES, locationsByGovernorate } from "@/data/egypt";

interface Search { role?: "driver" | "passenger" }

export const Route = createFileRoute("/signup")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    role: s.role === "driver" ? "driver" : "passenger",
  }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const isDriver = search.role === "driver";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [license, setLicense] = useState("");
  const [bus, setBus] = useState("");
  const [lineGov, setLineGov] = useState("");
  const [lineFrom, setLineFrom] = useState("");
  const [lineTo, setLineTo] = useState("");
  const [loading, setLoading] = useState(false);

  const lineCities = lineGov ? locationsByGovernorate(lineGov) : [];



  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/", replace: true });
    });
  }, [navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^01[0125]\d{8}$/.test(phone)) {
      toast.error("رقم الموبايل غير صحيح");
      return;
    }
    if (isDriver) {
      if (!lineGov || !lineFrom || !lineTo) {
        toast.error("لازم تحدد محافظة الخط ونقطة البداية والنهاية");
        return;
      }
      if (lineFrom === lineTo) {
        toast.error("نقطة البداية والنهاية لازم يكونوا مختلفين");
        return;
      }
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: fullName,
          phone,
          role: isDriver ? "driver" : "passenger",
          ...(isDriver
            ? {
                license_number: license,
                bus_number: bus,
                line_governorate: lineGov,
                line_from: lineFrom,
                line_to: lineTo,
              }
            : {}),
        },
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("اتعمل الحساب! ممكن تدخل دلوقتي");
    navigate({ to: "/", replace: true });
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <Card className="p-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          {isDriver ? <Bus className="h-6 w-6 text-accent" /> : <User className="h-6 w-6 text-primary" />}
          <h1 className="text-2xl font-extrabold text-center">
            {isDriver ? "إنشاء حساب سواق" : "إنشاء حساب راكب"}
          </h1>
        </div>
        <p className="text-sm text-muted-foreground text-center mb-6">
          {isDriver ? "سجّل بياناتك علشان تنضم لأسطول السواقين" : "سجّل بياناتك علشان تقدر تحجز رحلاتك"}
        </p>

        <div className="flex gap-2 mb-6">
          <Link to="/signup" search={{ role: "passenger" }}
            className={`flex-1 text-center py-2 rounded-md text-sm font-semibold border ${!isDriver ? "bg-primary text-primary-foreground border-primary" : "text-muted-foreground"}`}>
            راكب
          </Link>
          <Link to="/signup" search={{ role: "driver" }}
            className={`flex-1 text-center py-2 rounded-md text-sm font-semibold border ${isDriver ? "bg-accent text-accent-foreground border-accent" : "text-muted-foreground"}`}>
            سواق
          </Link>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor="name">الاسم بالكامل</Label>
            <Input id="name" required minLength={2} maxLength={100}
              value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="مثلاً: محمد أحمد" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">رقم الموبايل</Label>
            <Input id="phone" required inputMode="numeric" dir="ltr"
              value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" />
          </div>
          {isDriver && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="license">رقم الرخصة</Label>
                <Input id="license" dir="ltr" maxLength={50}
                  value={license} onChange={(e) => setLicense(e.target.value)} placeholder="رقم رخصة القيادة" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bus">رقم الميكروباص</Label>
                <Input id="bus" dir="ltr" maxLength={50}
                  value={bus} onChange={(e) => setBus(e.target.value)} placeholder="رقم لوحة الميكروباص" />
              </div>

              <div className="rounded-lg border bg-muted/40 p-3 space-y-3">
                <p className="text-sm font-semibold">خط السير (مينفعش تشتغل على خط تاني)</p>
                <div className="space-y-1.5">
                  <Label>المحافظة</Label>
                  <Select value={lineGov} onValueChange={(v) => { setLineGov(v); setLineFrom(""); setLineTo(""); }}>
                    <SelectTrigger><SelectValue placeholder="اختر المحافظة" /></SelectTrigger>
                    <SelectContent>
                      {GOVERNORATES.map((g) => (<SelectItem key={g.name} value={g.name}>{g.name}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label>من</Label>
                    <Select value={lineFrom} onValueChange={setLineFrom} disabled={!lineGov}>
                      <SelectTrigger><SelectValue placeholder="البداية" /></SelectTrigger>
                      <SelectContent>
                        {lineCities.map((c) => (<SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>إلى</Label>
                    <Select value={lineTo} onValueChange={setLineTo} disabled={!lineGov}>
                      <SelectTrigger><SelectValue placeholder="النهاية" /></SelectTrigger>
                      <SelectContent>
                        {lineCities.map((c) => (<SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input id="email" type="email" required dir="ltr"
              value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">كلمة السر</Label>
            <Input id="password" type="password" required minLength={6}
              value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6 حروف على الأقل" />
          </div>
          <Button type="submit"
            className={`w-full ${isDriver ? "bg-accent hover:bg-accent/90 text-accent-foreground" : ""}`}
            disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin ms-2" /> : <UserPlus className="h-4 w-4 ms-2" />}
            إنشاء الحساب
          </Button>
        </form>
        <p className="text-sm text-center mt-6 text-muted-foreground">
          عندك حساب بالفعل؟{" "}
          <Link to="/login" className="text-primary font-semibold underline">سجل دخول</Link>
        </p>
      </Card>
    </div>
  );
}
