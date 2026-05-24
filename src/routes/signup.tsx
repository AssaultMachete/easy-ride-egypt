import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { UserPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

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
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: fullName, phone },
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
        <h1 className="text-2xl font-extrabold text-center mb-2">إنشاء حساب جديد</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">سجّل بياناتك علشان تقدر تحجز رحلاتك</p>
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
          <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={loading}>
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
