import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Bus } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">الصفحة غير موجودة</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          الصفحة اللي بتدور عليها مش موجودة أو اتنقلت.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            الرجوع للرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          حصل خطأ غير متوقع
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          ممكن تجرّب تاني أو ترجع للصفحة الرئيسية.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            حاول مرة تانية
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            الرئيسية
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "احجز رحلتك بسهولة | Smart Bus" },
      {
        name: "description",
        content: "حجز تذاكر الميكروباص بين محافظات مصر بأسهل طريقة. اختر مقعدك، ادفع، واتتبع رحلتك.",
      },
      { property: "og:title", content: "احجز رحلتك بسهولة | Smart Bus" },
      { property: "og:description", content: "A modern, responsive RTL bus booking web app for Egypt, featuring real-time tracking and an admin dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "احجز رحلتك بسهولة | Smart Bus" },
      { name: "description", content: "A modern, responsive RTL bus booking web app for Egypt, featuring real-time tracking and an admin dashboard." },
      { name: "twitter:description", content: "A modern, responsive RTL bus booking web app for Egypt, featuring real-time tracking and an admin dashboard." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/6ce840d4-a10b-4dbb-931f-a88e03ffd38f/id-preview-a22511e2--d33971ca-6c4a-440e-8f4f-ce24c75097ef.lovable.app-1779618710934.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/6ce840d4-a10b-4dbb-931f-a88e03ffd38f/id-preview-a22511e2--d33971ca-6c4a-440e-8f4f-ce24c75097ef.lovable.app-1779618710934.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Header() {
  return (
    <header className="border-b bg-card sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-primary">
          <Bus className="h-6 w-6" />
          <span>Smart Bus</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            الرئيسية
          </Link>
          <Link
            to="/dashboard"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            لوحة التحكم
          </Link>
        </nav>
      </div>
    </header>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1">
          <Outlet />
        </main>
        <footer className="border-t bg-card mt-12">
          <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground space-y-2">
            <p>© {new Date().getFullYear()} Smart Bus — جميع الحقوق محفوظة</p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
              <span>📞 شكاوي: <a href="tel:01092701564" className="underline hover:text-foreground">01092701564</a></span>
              <span>✉️ بريد: <a href="mailto:ae201055ae@gmail.com" className="underline hover:text-foreground">ae201055ae@gmail.com</a></span>
              <span>📍 العنوان: WE Ismailia</span>
            </div>
          </div>
        </footer>
        <Toaster position="top-center" richColors />
      </div>
    </QueryClientProvider>
  );
}
