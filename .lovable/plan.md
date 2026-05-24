# Simple Ride Booker — خطة التنفيذ

تطبيق حجز رحلات أتوبيس باللغة العربية (RTL) مع خريطة تفاعلية لمصر، اختيار مقاعد، حفظ الحجوزات في Google Sheets، ولوحة تحكم إدارية بالتحليلات.

## المتطلبات المسبقة قبل البدء

1. **Google Sheets Connector**: حالياً غير مفعّل في المشروع. سأطلب منك ربطه قبل تنفيذ أجزاء الحجز/الداشبورد. لو وافقت، هطلب الربط أول ما تعتمد الخطة.
2. **Google Sheet**: لازم تعمل Sheet فاضي وفيه Tab اسمه `Bookings` بالأعمدة: Booking ID, الاسم, الموبايل, البريد, من, إلى, التاريخ, المقاعد, الإجمالي, شركة النقل, وقت الحجز.
3. **حساب الأدمن**: ملاحظة أمنية — تخزين `admin/123456` في الفرونت غير آمن. هنفذها كما طلبت لكن مع تنبيه.

## الصفحات والمسارات (TanStack Router)

| المسار | الوصف |
|---|---|
| `/` | البحث + الرحلات المتاحة + الخريطة |
| `/booking/$rideId` | اختيار المقاعد + بيانات الراكب + الدفع |
| `/ticket/$bookingId` | التذكرة الرقمية + التتبع المباشر |
| `/login` | دخول الأدمن |
| `/_admin/dashboard` | لوحة التحكم (محمية) |

## الميزات

### 1) الواجهة والـ RTL
- `dir="rtl"`, `lang="ar"` في `__root.tsx`
- خط Tajawal من Google Fonts
- لوحة ألوان: primary #1E40AF, accent #10B981, bg #FFFFFF, text #1F2937 — كـ tokens في `src/styles.css` بصيغة oklch
- تواريخ بصيغة عربية ميلادية عبر `Intl.DateTimeFormat('ar-EG')`

### 2) صفحة البحث الرئيسية
- Hero: «احجز رحلتك بسهولة»
- Form: من / إلى (Dropdown بالـ27 محافظة) / التاريخ (Calendar) / عدد الركاب
- زر «ابحث عن الرحلات» → يعرض قائمة رحلات mock

### 3) قائمة الرحلات + الخريطة
- بطاقات: شركة النقل، مغادرة/وصول، المدة، السعر بالجنيه، المقاعد المتاحة، زر «احجز الآن»
- خريطة Leaflet لمصر (lat 26.8206, lng 30.8025, zoom 6)
- عند Hover/Selection: رسم خط بين محافظتي الانطلاق والوصول مع Markers
- إحداثيات حقيقية لكبرى المدن المصرية

### 4) اختيار المقاعد
- شبكة 2x2 + ممر في النص (10 صفوف = 40 مقعد)
- ألوان: متاح/محدد/محجوز
- تحديث السعر الإجمالي مباشرة

### 5) بيانات الراكب + الحجز
- Form: الاسم / موبايل (تحقق رقم مصري `^01[0-2,5]\d{8}$`) / البريد
- Sidebar ملخص الحجز
- «تأكيد الحجز» → استدعاء Server Function يكتب الصف في Google Sheets via connector gateway

### 6) التذكرة + التتبع المباشر
- QR Code (مكتبة `qrcode.react`)
- خريطة Leaflet + نقطة بتتحرك بين المحافظتين كل 3 ثواني (lerp)
- ETA بالعربية

### 7) لوحة التحكم `/dashboard`
- محمية بـ localStorage flag + redirect لـ `/login`
- قراءة Bookings من Google Sheets via Server Function
- 4 KPI Cards
- Recharts: Bar (أعلى 5 خطوط), Line (آخر 30 يوم), Pie (توزيع شركات النقل)
- جدول مع بحث/فلترة/تصدير Excel (`xlsx`)
- زر «تحديث البيانات»

### 8) صفحة Login
- `admin / 123456` → حفظ flag في localStorage → redirect `/dashboard`
- خطأ: «بيانات الدخول غير صحيحة»

## التفاصيل التقنية

- **Libs جديدة**: `leaflet`, `react-leaflet`, `@types/leaflet`, `qrcode.react`, `xlsx`, `recharts` (موجود غالباً)
- **Google Sheets**: Server Functions (`createServerFn`) تستخدم connector gateway:
  - `appendBooking` → `POST /spreadsheets/{id}/values/Bookings!A:K:append?valueInputOption=USER_ENTERED`
  - `listBookings` → `GET /spreadsheets/{id}/values/Bookings!A:K`
- **Spreadsheet ID**: هتحتاج تبعتهولي ID الـ Sheet اللي عملته، أو نخزنه كـ secret `BOOKINGS_SHEET_ID`
- **Mock Rides**: مصفوفة ثابتة في `src/data/rides.ts` بـ ~20 رحلة بين محافظات مختلفة وشركات (Go Bus, Blue Bus, West & Mid Delta, Super Jet)
- **Validation**: Zod للـ forms

## ترتيب التنفيذ

1. Design system + خطوط + Layout + Header
2. Mock data (governorates, coordinates, rides, companies)
3. صفحة البحث + قائمة الرحلات + خريطة Leaflet
4. صفحة اختيار المقاعد + بيانات الراكب
5. ربط Google Sheets connector + Server Functions
6. صفحة التذكرة + التتبع المباشر
7. Login + Dashboard + Charts + Export

## ملاحظات وقرارات تحتاج تأكيدك

- **Sheet ID**: لازم تبعته بعد ما تعمل الـ Sheet
- **Admin Auth**: localStorage فقط (غير آمن لكن مطلوب صريحاً)
- **Mock Rides**: هتكون ثابتة في الكود (مش في DB) كما هو واضح من الطلب
