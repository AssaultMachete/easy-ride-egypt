import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bus, User, LogIn } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/welcome")({
  head: () => ({
    meta: [
      { title: "Smart Bus | اختر نوع الحساب" },
      { name: "description", content: "اختر التسجيل كراكب أو كسائق في Smart Bus." },
      { property: "og:title", content: "Smart Bus | اختر نوع الحساب" },
      { property: "og:description", content: "اختر التسجيل كراكب أو كسائق في Smart Bus." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WelcomePage,
});

const languages = [
  { code: "ar", flag: "🇪🇬", name: "العربية" }, { code: "en", flag: "🇬🇧", name: "English" },
  { code: "fr", flag: "🇫🇷", name: "Français" }, { code: "es", flag: "🇪🇸", name: "Español" },
  { code: "de", flag: "🇩🇪", name: "Deutsch" }, { code: "zh", flag: "🇨🇳", name: "中文" },
  { code: "hi", flag: "🇮🇳", name: "हिन्दी" }, { code: "ur", flag: "🇵🇰", name: "اردو" },
  { code: "tr", flag: "🇹🇷", name: "Türkçe" }, { code: "ru", flag: "🇷🇺", name: "Русский" },
  { code: "pt", flag: "🇧🇷", name: "Português" }, { code: "it", flag: "🇮🇹", name: "Italiano" },
  { code: "ja", flag: "🇯🇵", name: "日本語" }, { code: "ko", flag: "🇰🇷", name: "한국어" },
  { code: "fa", flag: "🇮🇷", name: "فارسی" }, { code: "bn", flag: "🇧🇩", name: "বাংলা" },
  { code: "id", flag: "🇮🇩", name: "Bahasa Indonesia" }, { code: "sw", flag: "🇰🇪", name: "Kiswahili" },
  { code: "vi", flag: "🇻🇳", name: "Tiếng Việt" }, { code: "th", flag: "🇹🇭", name: "ไทย" },
  { code: "nl", flag: "🇳🇱", name: "Nederlands" }, { code: "pl", flag: "🇵🇱", name: "Polski" },
  { code: "uk", flag: "🇺🇦", name: "Українська" }, { code: "el", flag: "🇬🇷", name: "Ελληνικά" },
  { code: "he", flag: "🇮🇱", name: "עברית" }, { code: "sv", flag: "🇸🇪", name: "Svenska" },
  { code: "no", flag: "🇳🇴", name: "Norsk" }, { code: "da", flag: "🇩🇰", name: "Dansk" },
  { code: "fi", flag: "🇫🇮", name: "Suomi" }, { code: "ro", flag: "🇷🇴", name: "Română" },
  { code: "ms", flag: "🇲🇾", name: "Bahasa Melayu" }, { code: "fil", flag: "🇵🇭", name: "Filipino" },
  { code: "am", flag: "🇪🇹", name: "አማርኛ" }, { code: "ha", flag: "🇳🇬", name: "Hausa" },
  { code: "yo", flag: "🇳🇬", name: "Yorùbá" }, { code: "zu", flag: "🇿🇦", name: "isiZulu" },
  { code: "cs", flag: "🇨🇿", name: "Čeština" }, { code: "hu", flag: "🇭🇺", name: "Magyar" },
  { code: "so", flag: "🇸🇴", name: "Soomaali" }, { code: "ne", flag: "🇳🇵", name: "नेपाली" },
];

type WelcomeCopy = { title: string; subtitle: string; passenger: string; passengerDesc: string; driver: string; driverDesc: string; existing: string; login: string; start: string; language: string };
const englishCopy: WelcomeCopy = {
  title: "Welcome to Smart Bus", subtitle: "Choose an account type to get started",
  passenger: "Register as a passenger", passengerDesc: "Book a seat on local trips and track your journey.",
  driver: "Register as a driver", driverDesc: "Join our drivers and add your license and microbus details.",
  existing: "Already have an account?", login: "Sign in", start: "Create account", language: "Choose language",
};
const copy: Record<string, WelcomeCopy> = {
  ar: { title: "أهلاً بيك في Smart Bus", subtitle: "اختار نوع الحساب علشان تبدأ", passenger: "تسجيل كراكب", passengerDesc: "احجز مقعدك في رحلات محافظتك وضواحيها واتتبع رحلتك.", driver: "تسجيل كسواق", driverDesc: "انضم لأسطول السواقين وأضف بياناتك (الرخصة ورقم الميكروباص).", existing: "عندك حساب بالفعل؟", login: "سجّل دخول", start: "ابدأ التسجيل", language: "اختر اللغة" },
  en: englishCopy,
  fr: { title: "Bienvenue sur Smart Bus", subtitle: "Choisissez un type de compte pour commencer", passenger: "Inscription passager", passengerDesc: "Réservez votre place et suivez votre trajet.", driver: "Inscription chauffeur", driverDesc: "Rejoignez nos chauffeurs avec votre permis et les détails du minibus.", existing: "Vous avez déjà un compte ?", login: "Se connecter", start: "Créer un compte", language: "Choisir la langue" },
  es: { title: "Bienvenido a Smart Bus", subtitle: "Elige un tipo de cuenta para comenzar", passenger: "Registro de pasajero", passengerDesc: "Reserva tu asiento y sigue tu viaje.", driver: "Registro de conductor", driverDesc: "Únete con tu licencia y los datos de tu microbús.", existing: "¿Ya tienes una cuenta?", login: "Iniciar sesión", start: "Crear cuenta", language: "Elegir idioma" },
  de: { title: "Willkommen bei Smart Bus", subtitle: "Wähle einen Kontotyp, um zu beginnen", passenger: "Als Fahrgast registrieren", passengerDesc: "Sichere dir einen Sitzplatz und verfolge deine Fahrt.", driver: "Als Fahrer registrieren", driverDesc: "Melde dich mit Führerschein und Minibusdaten an.", existing: "Du hast bereits ein Konto?", login: "Anmelden", start: "Konto erstellen", language: "Sprache wählen" },
  zh: { title: "欢迎使用 Smart Bus", subtitle: "选择账户类型以开始", passenger: "乘客注册", passengerDesc: "预订座位并追踪行程。", driver: "司机注册", driverDesc: "加入我们并填写驾照和小巴信息。", existing: "已经有账户？", login: "登录", start: "创建账户", language: "选择语言" },
  hi: { title: "Smart Bus में आपका स्वागत है", subtitle: "शुरू करने के लिए खाता प्रकार चुनें", passenger: "यात्री के रूप में पंजीकरण", passengerDesc: "अपनी सीट बुक करें और यात्रा ट्रैक करें।", driver: "चालक के रूप में पंजीकरण", driverDesc: "लाइसेंस और मिनीबस विवरण के साथ जुड़ें।", existing: "पहले से खाता है?", login: "साइन इन", start: "खाता बनाएँ", language: "भाषा चुनें" },
  ur: { title: "Smart Bus میں خوش آمدید", subtitle: "شروع کرنے کے لیے اکاؤنٹ کی قسم منتخب کریں", passenger: "مسافر کے طور پر رجسٹر کریں", passengerDesc: "اپنی نشست بک کریں اور سفر کو ٹریک کریں۔", driver: "ڈرائیور کے طور پر رجسٹر کریں", driverDesc: "لائسنس اور منی بس کی معلومات کے ساتھ شامل ہوں۔", existing: "پہلے سے اکاؤنٹ ہے؟", login: "سائن اِن", start: "اکاؤنٹ بنائیں", language: "زبان منتخب کریں" },
  tr: { title: "Smart Bus'a Hoş Geldiniz", subtitle: "Başlamak için hesap türünü seçin", passenger: "Yolcu olarak kaydol", passengerDesc: "Koltuğunu ayırt ve yolculuğunu takip et.", driver: "Sürücü olarak kaydol", driverDesc: "Ehliyet ve minibüs bilgilerinle bize katıl.", existing: "Zaten hesabın var mı?", login: "Giriş yap", start: "Hesap oluştur", language: "Dil seçin" },
  ru: { title: "Добро пожаловать в Smart Bus", subtitle: "Выберите тип аккаунта, чтобы начать", passenger: "Регистрация пассажира", passengerDesc: "Забронируйте место и следите за поездкой.", driver: "Регистрация водителя", driverDesc: "Присоединяйтесь с данными о правах и микроавтобусе.", existing: "Уже есть аккаунт?", login: "Войти", start: "Создать аккаунт", language: "Выберите язык" },
  pt: { title: "Bem-vindo ao Smart Bus", subtitle: "Escolha o tipo de conta para começar", passenger: "Cadastro de passageiro", passengerDesc: "Reserve seu lugar e acompanhe sua viagem.", driver: "Cadastro de motorista", driverDesc: "Junte-se com sua carteira e os dados do micro-ônibus.", existing: "Já tem uma conta?", login: "Entrar", start: "Criar conta", language: "Escolher idioma" },
  it: { title: "Benvenuto su Smart Bus", subtitle: "Scegli un tipo di account per iniziare", passenger: "Registrati come passeggero", passengerDesc: "Prenota il tuo posto e segui il viaggio.", driver: "Registrati come conducente", driverDesc: "Unisciti con patente e dati del minibus.", existing: "Hai già un account?", login: "Accedi", start: "Crea account", language: "Scegli la lingua" },
  ja: { title: "Smart Busへようこそ", subtitle: "アカウントの種類を選んで開始", passenger: "乗客として登録", passengerDesc: "座席を予約して移動を追跡できます。", driver: "運転手として登録", driverDesc: "免許証とミニバスの情報を登録してください。", existing: "アカウントをお持ちですか？", login: "ログイン", start: "アカウントを作成", language: "言語を選択" },
  ko: { title: "Smart Bus에 오신 것을 환영합니다", subtitle: "시작하려면 계정 유형을 선택하세요", passenger: "승객으로 가입", passengerDesc: "좌석을 예약하고 여정을 추적하세요.", driver: "운전기사로 가입", driverDesc: "면허와 미니버스 정보를 등록하고 함께하세요.", existing: "이미 계정이 있나요?", login: "로그인", start: "계정 만들기", language: "언어 선택" },
  fa: { title: "به Smart Bus خوش آمدید", subtitle: "برای شروع نوع حساب را انتخاب کنید", passenger: "ثبت‌نام مسافر", passengerDesc: "صندلی خود را رزرو کنید و سفر را دنبال کنید.", driver: "ثبت‌نام راننده", driverDesc: "با اطلاعات گواهینامه و مینی‌بوس به ما بپیوندید.", existing: "قبلاً حساب دارید؟", login: "ورود", start: "ایجاد حساب", language: "انتخاب زبان" },
};
const rtlLanguages = new Set(["ar", "fa", "ur", "he"]);

function WelcomePage() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("ar");

  useEffect(() => {
    const saved = window.localStorage.getItem("smartbus-language");
    if (saved && languages.some((item) => item.code === saved)) setLanguage(saved);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("smartbus-language", language);
    document.documentElement.lang = language;
    document.documentElement.dir = rtlLanguages.has(language) ? "rtl" : "ltr";
  }, [language]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/", replace: true });
    });
  }, [navigate]);

  const text = copy[language] ?? englishCopy;
  const selected = languages.find((item) => item.code === language) ?? languages[0];

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-3xl text-center space-y-8">
        <div className="flex justify-center">
          <div className="flex items-center gap-3">
            <label htmlFor="welcome-language" className="text-sm font-semibold">{text.language}</label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger id="welcome-language" className="w-56">
                <SelectValue>{selected ? `${selected.flag} ${selected.name}` : undefined}</SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-80">
                {languages.map((item) => (
                  <SelectItem key={item.code} value={item.code}>
                    <span className="inline-flex items-center gap-2"><span aria-hidden="true">{item.flag}</span>{item.name}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-extrabold">{text.title}</h1>
          <p className="text-muted-foreground">{text.subtitle}</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <ChoiceCard icon={<User className="h-10 w-10" />} title={text.passenger} desc={text.passengerDesc} to="passenger" startText={text.start} />
          <ChoiceCard icon={<Bus className="h-10 w-10" />} title={text.driver} desc={text.driverDesc} to="driver" accent startText={text.start} />
        </div>

        <p className="text-sm text-muted-foreground">
          {text.existing}{" "}
          <Link to="/login" className="text-primary font-semibold underline inline-flex items-center gap-1">
            <LogIn className="h-3.5 w-3.5" /> {text.login}
          </Link>
        </p>
      </div>
    </div>
  );
}

function ChoiceCard({ icon, title, desc, to, accent, startText }: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  to: "driver" | "passenger";
  accent?: boolean;
  startText: string;
}) {
  return (
    <Card className="p-6 flex flex-col items-center gap-4 hover:shadow-lg hover:border-primary/50 transition-all">
      <div className={accent ? "text-accent" : "text-primary"}>{icon}</div>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-sm text-muted-foreground flex-1">{desc}</p>
      <Button asChild className={accent ? "w-full bg-accent hover:bg-accent/90 text-accent-foreground" : "w-full"}>
        <Link to="/signup" search={{ role: to }}>{startText}</Link>
      </Button>
    </Card>
  );
}