import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Bus, User, LogIn } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/welcome")({
  component: WelcomePage,
});

function WelcomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/", replace: true });
    });
  }, [navigate]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-3xl text-center space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-extrabold">أهلاً بيك في رحلات الإسماعيلية</h1>
          <p className="text-muted-foreground">اختار نوع الحساب علشان تبدأ</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <ChoiceCard
            icon={<User className="h-10 w-10" />}
            title="تسجيل كراكب"
            desc="احجز مقعدك في رحلات الإسماعيلية وضواحيها واتتبع رحلتك."
            to="passenger"
          />
          <ChoiceCard
            icon={<Bus className="h-10 w-10" />}
            title="تسجيل كسواق"
            desc="انضم لأسطول السواقين وأضف بياناتك (الرخصة ورقم الميكروباص)."
            to="driver"
            accent
          />
        </div>

        <p className="text-sm text-muted-foreground">
          عندك حساب بالفعل؟{" "}
          <Link to="/login" className="text-primary font-semibold underline inline-flex items-center gap-1">
            <LogIn className="h-3.5 w-3.5" /> سجّل دخول
          </Link>
        </p>
      </div>
    </div>
  );
}

function ChoiceCard({
  icon, title, desc, to, accent,
}: { icon: React.ReactNode; title: string; desc: string; to: "driver" | "passenger"; accent?: boolean }) {
  return (
    <Card className="p-6 flex flex-col items-center gap-4 hover:shadow-lg hover:border-primary/50 transition-all">
      <div className={accent ? "text-accent" : "text-primary"}>{icon}</div>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-sm text-muted-foreground flex-1">{desc}</p>
      <Button asChild className={accent ? "w-full bg-accent hover:bg-accent/90 text-accent-foreground" : "w-full"}>
        <Link to="/signup" search={{ role: to }}>ابدأ التسجيل</Link>
      </Button>
    </Card>
  );
}
