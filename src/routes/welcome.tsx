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
  { code: "af", flag: "🇿🇦", name: "Afrikaans" }, { code: "sq", flag: "🇦🇱", name: "Shqip" },
  { code: "hy", flag: "🇦🇲", name: "Հայերեն" }, { code: "az", flag: "🇦🇿", name: "Azərbaycanca" },
  { code: "eu", flag: "🇪🇸", name: "Euskara" }, { code: "be", flag: "🇧🇾", name: "Беларуская" },
  { code: "bs", flag: "🇧🇦", name: "Bosanski" }, { code: "bg", flag: "🇧🇬", name: "Български" },
  { code: "my", flag: "🇲🇲", name: "မြန်မာ" }, { code: "ca", flag: "🇪🇸", name: "Català" },
  { code: "hr", flag: "🇭🇷", name: "Hrvatski" }, { code: "et", flag: "🇪🇪", name: "Eesti" },
  { code: "gl", flag: "🇪🇸", name: "Galego" }, { code: "gu", flag: "🇮🇳", name: "ગુજરાતી" },
  { code: "is", flag: "🇮🇸", name: "Íslenska" }, { code: "ig", flag: "🇳🇬", name: "Asụsụ Igbo" },
  { code: "ga", flag: "🇮🇪", name: "Gaeilge" }, { code: "jv", flag: "🇮🇩", name: "Basa Jawa" },
  { code: "kn", flag: "🇮🇳", name: "ಕನ್ನಡ" }, { code: "kk", flag: "🇰🇿", name: "Қазақша" },
  { code: "km", flag: "🇰🇭", name: "ភាសាខ្មែរ" }, { code: "rw", flag: "🇷🇼", name: "Ikinyarwanda" },
  { code: "ky", flag: "🇰🇬", name: "Кыргызча" }, { code: "lo", flag: "🇱🇦", name: "ລາວ" },
  { code: "lv", flag: "🇱🇻", name: "Latviešu" }, { code: "lt", flag: "🇱🇹", name: "Lietuvių" },
  { code: "lb", flag: "🇱🇺", name: "Lëtzebuergesch" }, { code: "mk", flag: "🇲🇰", name: "Македонски" },
  { code: "mg", flag: "🇲🇬", name: "Malagasy" }, { code: "ml", flag: "🇮🇳", name: "മലയാളം" },
  { code: "mt", flag: "🇲🇹", name: "Malti" }, { code: "mi", flag: "🇳🇿", name: "Te Reo Māori" },
  { code: "mr", flag: "🇮🇳", name: "मराठी" }, { code: "mn", flag: "🇲🇳", name: "Монгол" },
  { code: "or", flag: "🇮🇳", name: "ଓଡ଼ିଆ" }, { code: "ps", flag: "🇦🇫", name: "پښتو" },
  { code: "pa", flag: "🇮🇳", name: "ਪੰਜਾਬੀ" }, { code: "si", flag: "🇱🇰", name: "සිංහල" },
  { code: "sk", flag: "🇸🇰", name: "Slovenčina" }, { code: "sl", flag: "🇸🇮", name: "Slovenščina" },
  { code: "su", flag: "🇮🇩", name: "Basa Sunda" }, { code: "tg", flag: "🇹🇯", name: "Тоҷикӣ" },
  { code: "ta", flag: "🇮🇳", name: "தமிழ்" }, { code: "te", flag: "🇮🇳", name: "తెలుగు" },
  { code: "tk", flag: "🇹🇲", name: "Türkmençe" }, { code: "uz", flag: "🇺🇿", name: "Oʻzbekcha" },
  { code: "cy", flag: "🏴", name: "Cymraeg" }, { code: "xh", flag: "🇿🇦", name: "isiXhosa" },
  { code: "sr", flag: "🇷🇸", name: "Српски" },
  { code: "dv", flag: "🇲🇻", name: "ދިވެހި" }, { code: "dz", flag: "🇧🇹", name: "རྫོང་ཁ" },
  { code: "fo", flag: "🇫🇴", name: "Føroyskt" }, { code: "gd", flag: "🏴", name: "Gàidhlig" },
  { code: "sa", flag: "🇮🇳", name: "संस्कृतम्" }, { code: "bo", flag: "🇨🇳", name: "བོད་སྐད" },
  { code: "tt", flag: "🇷🇺", name: "Татарча" }, { code: "ug", flag: "🇨🇳", name: "ئۇيغۇرچە" },
  { code: "yi", flag: "🇮🇱", name: "ייִדיש" }, { code: "la", flag: "🇻🇦", name: "Latina" },
  { code: "as", flag: "🇮🇳", name: "অসমীয়া" }, { code: "ckb", flag: "🇮🇶", name: "کوردی" },
  { code: "yue", flag: "🇭🇰", name: "粵語" }, { code: "br", flag: "🇫🇷", name: "Brezhoneg" },
  { code: "co", flag: "🇫🇷", name: "Corsu" }, { code: "se", flag: "🇳🇴", name: "Davvisámegiella" },
  { code: "eo", flag: "🌐", name: "Esperanto" }, { code: "pap", flag: "🇨🇼", name: "Papiamentu" },
  { code: "ln", flag: "🇨🇩", name: "Lingála" }, { code: "sn", flag: "🇿🇼", name: "chiShona" },
  { code: "ny", flag: "🇲🇼", name: "Chichewa" }, { code: "st", flag: "🇱🇸", name: "Sesotho" },
  { code: "tn", flag: "🇧🇼", name: "Setswana" }, { code: "wo", flag: "🇸🇳", name: "Wolof" },
  { code: "om", flag: "🇪🇹", name: "Afaan Oromoo" }, { code: "ak", flag: "🇬🇭", name: "Akan" },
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
  bn: { title: "Smart Bus-এ স্বাগতম", subtitle: "শুরু করতে একটি অ্যাকাউন্টের ধরন বেছে নিন", passenger: "যাত্রী হিসেবে নিবন্ধন", passengerDesc: "আসন বুক করুন এবং আপনার যাত্রা অনুসরণ করুন।", driver: "চালক হিসেবে নিবন্ধন", driverDesc: "লাইসেন্স ও মিনিবাসের তথ্য দিয়ে যোগ দিন।", existing: "আগে থেকেই অ্যাকাউন্ট আছে?", login: "সাইন ইন", start: "অ্যাকাউন্ট তৈরি করুন", language: "ভাষা বেছে নিন" },
  vi: { title: "Chào mừng đến với Smart Bus", subtitle: "Chọn loại tài khoản để bắt đầu", passenger: "Đăng ký hành khách", passengerDesc: "Đặt chỗ và theo dõi chuyến đi của bạn.", driver: "Đăng ký tài xế", driverDesc: "Tham gia với giấy phép và thông tin xe buýt nhỏ.", existing: "Đã có tài khoản?", login: "Đăng nhập", start: "Tạo tài khoản", language: "Chọn ngôn ngữ" },
  th: { title: "ยินดีต้อนรับสู่ Smart Bus", subtitle: "เลือกประเภทบัญชีเพื่อเริ่มต้น", passenger: "สมัครเป็นผู้โดยสาร", passengerDesc: "จองที่นั่งและติดตามการเดินทางของคุณ", driver: "สมัครเป็นคนขับ", driverDesc: "เข้าร่วมโดยเพิ่มใบอนุญาตและข้อมูลรถมินิบัส", existing: "มีบัญชีอยู่แล้ว?", login: "เข้าสู่ระบบ", start: "สร้างบัญชี", language: "เลือกภาษา" },
  nl: { title: "Welkom bij Smart Bus", subtitle: "Kies een accounttype om te beginnen", passenger: "Registreren als passagier", passengerDesc: "Reserveer een plek en volg uw rit.", driver: "Registreren als chauffeur", driverDesc: "Sluit u aan met uw rijbewijs en minibusgegevens.", existing: "Hebt u al een account?", login: "Inloggen", start: "Account maken", language: "Kies een taal" },
  pl: { title: "Witamy w Smart Bus", subtitle: "Wybierz typ konta, aby rozpocząć", passenger: "Zarejestruj się jako pasażer", passengerDesc: "Zarezerwuj miejsce i śledź swoją podróż.", driver: "Zarejestruj się jako kierowca", driverDesc: "Dołącz, podając prawo jazdy i dane minibusa.", existing: "Masz już konto?", login: "Zaloguj się", start: "Utwórz konto", language: "Wybierz język" },
  uk: { title: "Ласкаво просимо до Smart Bus", subtitle: "Оберіть тип облікового запису", passenger: "Реєстрація пасажира", passengerDesc: "Забронюйте місце та відстежуйте поїздку.", driver: "Реєстрація водія", driverDesc: "Додайте посвідчення водія та дані мікроавтобуса.", existing: "Уже маєте обліковий запис?", login: "Увійти", start: "Створити обліковий запис", language: "Оберіть мову" },
  el: { title: "Καλώς ήρθατε στο Smart Bus", subtitle: "Επιλέξτε τύπο λογαριασμού για να ξεκινήσετε", passenger: "Εγγραφή ως επιβάτης", passengerDesc: "Κλείστε θέση και παρακολουθήστε τη διαδρομή σας.", driver: "Εγγραφή ως οδηγός", driverDesc: "Προσθέστε άδεια οδήγησης και στοιχεία μικρού λεωφορείου.", existing: "Έχετε ήδη λογαριασμό;", login: "Σύνδεση", start: "Δημιουργία λογαριασμού", language: "Επιλογή γλώσσας" },
  he: { title: "ברוכים הבאים ל‑Smart Bus", subtitle: "בחרו סוג חשבון כדי להתחיל", passenger: "הרשמה כנוסע", passengerDesc: "הזמינו מושב ועקבו אחר הנסיעה שלכם.", driver: "הרשמה כנהג", driverDesc: "הצטרפו והוסיפו רישיון ופרטי מיניבוס.", existing: "כבר יש לכם חשבון?", login: "התחברות", start: "יצירת חשבון", language: "בחירת שפה" },
  sv: { title: "Välkommen till Smart Bus", subtitle: "Välj kontotyp för att komma igång", passenger: "Registrera dig som passagerare", passengerDesc: "Boka en plats och följ din resa.", driver: "Registrera dig som förare", driverDesc: "Gå med genom att ange körkort och minibussuppgifter.", existing: "Har du redan ett konto?", login: "Logga in", start: "Skapa konto", language: "Välj språk" },
  no: { title: "Velkommen til Smart Bus", subtitle: "Velg kontotype for å komme i gang", passenger: "Registrer deg som passasjer", passengerDesc: "Bestill et sete og følg reisen din.", driver: "Registrer deg som sjåfør", driverDesc: "Bli med med førerkort og minibussinformasjon.", existing: "Har du allerede en konto?", login: "Logg inn", start: "Opprett konto", language: "Velg språk" },
  da: { title: "Velkommen til Smart Bus", subtitle: "Vælg kontotype for at komme i gang", passenger: "Tilmeld dig som passager", passengerDesc: "Book en plads, og følg din rejse.", driver: "Tilmeld dig som chauffør", driverDesc: "Bliv en del af os med kørekort og minibusoplysninger.", existing: "Har du allerede en konto?", login: "Log ind", start: "Opret konto", language: "Vælg sprog" },
  fi: { title: "Tervetuloa Smart Busiin", subtitle: "Valitse tilityyppi aloittaaksesi", passenger: "Rekisteröidy matkustajaksi", passengerDesc: "Varaa paikka ja seuraa matkaasi.", driver: "Rekisteröidy kuljettajaksi", driverDesc: "Liity mukaan lisäämällä ajokortti- ja minibussitiedot.", existing: "Onko sinulla jo tili?", login: "Kirjaudu sisään", start: "Luo tili", language: "Valitse kieli" },
  ro: { title: "Bun venit la Smart Bus", subtitle: "Alegeți tipul de cont pentru a începe", passenger: "Înregistrare ca pasager", passengerDesc: "Rezervați un loc și urmăriți călătoria.", driver: "Înregistrare ca șofer", driverDesc: "Alăturați-vă cu permisul și datele microbuzului.", existing: "Aveți deja un cont?", login: "Autentificare", start: "Creați un cont", language: "Alegeți limba" },
  ms: { title: "Selamat datang ke Smart Bus", subtitle: "Pilih jenis akaun untuk bermula", passenger: "Daftar sebagai penumpang", passengerDesc: "Tempah tempat duduk dan jejak perjalanan anda.", driver: "Daftar sebagai pemandu", driverDesc: "Sertai dengan lesen dan maklumat bas mini anda.", existing: "Sudah mempunyai akaun?", login: "Log masuk", start: "Cipta akaun", language: "Pilih bahasa" },
  fil: { title: "Maligayang pagdating sa Smart Bus", subtitle: "Pumili ng uri ng account upang magsimula", passenger: "Magparehistro bilang pasahero", passengerDesc: "Mag-book ng upuan at subaybayan ang biyahe.", driver: "Magparehistro bilang drayber", driverDesc: "Sumali gamit ang lisensya at detalye ng minibus.", existing: "May account ka na ba?", login: "Mag-sign in", start: "Gumawa ng account", language: "Pumili ng wika" },
  sw: { title: "Karibu Smart Bus", subtitle: "Chagua aina ya akaunti ili kuanza", passenger: "Jisajili kama abiria", passengerDesc: "Hifadhi kiti na ufuatilie safari yako.", driver: "Jisajili kama dereva", driverDesc: "Jiunge kwa kuweka leseni na taarifa za basi dogo.", existing: "Tayari una akaunti?", login: "Ingia", start: "Fungua akaunti", language: "Chagua lugha" },
  cs: { title: "Vítejte ve Smart Bus", subtitle: "Začněte výběrem typu účtu", passenger: "Registrace cestujícího", passengerDesc: "Rezervujte si místo a sledujte svou cestu.", driver: "Registrace řidiče", driverDesc: "Přidejte se s údaji o řidičském průkazu a minibusu.", existing: "Už máte účet?", login: "Přihlásit se", start: "Vytvořit účet", language: "Vybrat jazyk" },
  hu: { title: "Üdvözöljük a Smart Busnál", subtitle: "A kezdéshez válasszon fióktípust", passenger: "Regisztráció utasként", passengerDesc: "Foglaljon helyet, és kövesse az utazását.", driver: "Regisztráció sofőrként", driverDesc: "Csatlakozzon jogosítványa és kisbuszadatai megadásával.", existing: "Már van fiókja?", login: "Bejelentkezés", start: "Fiók létrehozása", language: "Nyelv kiválasztása" },
  ne: { title: "Smart Bus मा स्वागत छ", subtitle: "सुरु गर्न खाता प्रकार छान्नुहोस्", passenger: "यात्रुको रूपमा दर्ता गर्नुहोस्", passengerDesc: "सिट बुक गर्नुहोस् र आफ्नो यात्रा हेर्नुहोस्।", driver: "चालकको रूपमा दर्ता गर्नुहोस्", driverDesc: "लाइसेन्स र मिनिबसको विवरणसहित सहभागी हुनुहोस्।", existing: "पहिले नै खाता छ?", login: "साइन इन", start: "खाता बनाउनुहोस्", language: "भाषा छान्नुहोस्" },
  sr: { title: "Dobro došli u Smart Bus", subtitle: "Izaberite tip naloga za početak", passenger: "Registracija putnika", passengerDesc: "Rezervišite mesto i pratite svoje putovanje.", driver: "Registracija vozača", driverDesc: "Pridružite se uz podatke o dozvoli i minibusu.", existing: "Već imate nalog?", login: "Prijavite se", start: "Kreirajte nalog", language: "Izaberite jezik" },
  bg: { title: "Добре дошли в Smart Bus", subtitle: "Изберете тип профил, за да започнете", passenger: "Регистрация на пътник", passengerDesc: "Резервирайте място и проследете пътуването си.", driver: "Регистрация на шофьор", driverDesc: "Присъединете се с данни за книжката и микробуса.", existing: "Вече имате профил?", login: "Вход", start: "Създаване на профил", language: "Избор на език" },
  af: { title: "Welkom by Smart Bus", subtitle: "Kies 'n rekeningtipe om te begin", passenger: "Registreer as passasier", passengerDesc: "Bespreek 'n sitplek en volg jou reis.", driver: "Registreer as bestuurder", driverDesc: "Sluit aan met jou lisensie- en minibusbesonderhede.", existing: "Het jy reeds 'n rekening?", login: "Meld aan", start: "Skep rekening", language: "Kies taal" },
  az: { title: "Smart Bus-a xoş gəlmisiniz", subtitle: "Başlamaq üçün hesab növünü seçin", passenger: "Sərnişin kimi qeydiyyat", passengerDesc: "Yer bron edin və səfərinizi izləyin.", driver: "Sürücü kimi qeydiyyat", driverDesc: "Sürücülük vəsiqəsi və mikroavtobus məlumatları ilə qoşulun.", existing: "Artıq hesabınız var?", login: "Daxil ol", start: "Hesab yarat", language: "Dil seçin" },
  hy: { title: "Բարի գալուստ Smart Bus", subtitle: "Սկսելու համար ընտրեք հաշվի տեսակը", passenger: "Գրանցվել որպես ուղևոր", passengerDesc: "Ամրագրեք տեղ և հետևեք ձեր ուղևորությանը։", driver: "Գրանցվել որպես վարորդ", driverDesc: "Միացեք՝ լրացնելով վարորդական իրավունքի և միկրոավտոբուսի տվյալները։", existing: "Արդեն ունե՞ք հաշիվ։", login: "Մուտք գործել", start: "Ստեղծել հաշիվ", language: "Ընտրեք լեզուն" },
  pa: { title: "Smart Bus ਵਿੱਚ ਜੀ ਆਇਆਂ ਨੂੰ", subtitle: "ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਖਾਤੇ ਦੀ ਕਿਸਮ ਚੁਣੋ", passenger: "ਯਾਤਰੀ ਵਜੋਂ ਰਜਿਸਟਰ ਕਰੋ", passengerDesc: "ਸੀਟ ਬੁੱਕ ਕਰੋ ਅਤੇ ਆਪਣੀ ਯਾਤਰਾ ਵੇਖੋ।", driver: "ਡਰਾਈਵਰ ਵਜੋਂ ਰਜਿਸਟਰ ਕਰੋ", driverDesc: "ਲਾਇਸੈਂਸ ਅਤੇ ਮਿੰਨੀਬੱਸ ਦੇ ਵੇਰਵਿਆਂ ਨਾਲ ਜੁੜੋ।", existing: "ਪਹਿਲਾਂ ਹੀ ਖਾਤਾ ਹੈ?", login: "ਸਾਈਨ ਇਨ", start: "ਖਾਤਾ ਬਣਾਓ", language: "ਭਾਸ਼ਾ ਚੁਣੋ" },
  ta: { title: "Smart Bus-க்கு வரவேற்கிறோம்", subtitle: "தொடங்க கணக்கு வகையைத் தேர்ந்தெடுக்கவும்", passenger: "பயணியாகப் பதிவு செய்யுங்கள்", passengerDesc: "இருக்கையை முன்பதிவு செய்து பயணத்தைக் கண்காணிக்கவும்.", driver: "ஓட்டுநராகப் பதிவு செய்யுங்கள்", driverDesc: "உரிமம் மற்றும் மினிபஸ் விவரங்களுடன் இணையுங்கள்.", existing: "ஏற்கனவே கணக்கு உள்ளதா?", login: "உள்நுழைக", start: "கணக்கை உருவாக்கு", language: "மொழியைத் தேர்ந்தெடுக்கவும்" },
  te: { title: "Smart Bus కు స్వాగతం", subtitle: "ప్రారంభించడానికి ఖాతా రకాన్ని ఎంచుకోండి", passenger: "ప్రయాణికుడిగా నమోదు", passengerDesc: "సీటు బుక్ చేసి మీ ప్రయాణాన్ని ట్రాక్ చేయండి.", driver: "డ్రైవర్‌గా నమోదు", driverDesc: "లైసెన్స్ మరియు మినీబస్ వివరాలతో చేరండి.", existing: "ఇప్పటికే ఖాతా ఉందా?", login: "సైన్ ఇన్", start: "ఖాతా సృష్టించండి", language: "భాషను ఎంచుకోండి" },
  si: { title: "Smart Bus වෙත සාදරයෙන් පිළිගනිමු", subtitle: "ආරම්භ කිරීමට ගිණුම් වර්ගයක් තෝරන්න", passenger: "මගියෙකු ලෙස ලියාපදිංචි වන්න", passengerDesc: "ආසනයක් වෙන් කර ඔබේ ගමන අනුගමනය කරන්න.", driver: "රියදුරෙකු ලෙස ලියාපදිංචි වන්න", driverDesc: "රියදුරු බලපත්‍රය සහ කුඩා බස් තොරතුරු සමඟ එක්වන්න.", existing: "දැනටමත් ගිණුමක් තිබේද?", login: "පිවිසෙන්න", start: "ගිණුමක් සාදන්න", language: "භාෂාව තෝරන්න" },
  ps: { title: "Smart Bus ته ښه راغلاست", subtitle: "د پیل لپاره د حساب ډول وټاکئ", passenger: "د مسافر په توګه نوم‌لیکنه", passengerDesc: "څوکۍ بک کړئ او خپل سفر تعقیب کړئ.", driver: "د موټرچلوونکي په توګه نوم‌لیکنه", driverDesc: "د جواز او میني‌بوس معلوماتو سره یوځای شئ.", existing: "له مخکې حساب لرئ؟", login: "ننوتل", start: "حساب جوړ کړئ", language: "ژبه وټاکئ" },
};
const rtlLanguages = new Set(["ar", "fa", "ur", "he", "ps", "dv", "ug", "yi", "ckb"]);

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