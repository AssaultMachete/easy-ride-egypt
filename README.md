# Raya Bus Booking

اتفضل البرومت الكامل النهائي. خده Copy-Paste في Lovable على طول:

Create a modern, clean, and responsive RTL bus transportation and ticket booking web application named 'Simple Ride Booker' using React, Tailwind CSS, and Lucide React icons.

**Language & Localization:**

1. The entire website must be in Arabic by default. All UI text, buttons, labels, and content must be Arabic.

2. Use RTL layout for everything. Add dir="rtl" to html tag and configure Tailwind for RTL.

3. Dates should use Gregorian calendar but displayed in Arabic format: اليوم، الشهر، السنة.

4. Currency must be EGP - الجنيه المصري.

5. Use Arabic font 'Tajawal' or 'Cairo' from Google Fonts.

The application should include the following core features and pages:

**1. Home / Search Dashboard:**

A hero section with a clean layout and heading: 'احجز رحلتك بسهولة'.

A search form containing input fields for: 'من' (Departure city), 'إلى' (Destination city), 'التاريخ' (using a calendar picker), and 'عدد الركاب'.

Use a dropdown list for cities containing all 27 Egyptian governorates: القاهرة, الجيزة, الإسكندرية, الدقهلية, البحر الأحمر, البحيرة, الفيوم, الغربية, الإسماعيلية, المنوفية, المنيا, القليوبية, الوادي الجديد, السويس, اسوان, اسيوط, بني سويف, بورسعيد, دمياط, الشرقية, جنوب سيناء, كفر الشيخ, مطروح, الأقصر, قنا, شمال سيناء, سوهاج.

A 'ابحث عن الرحلات' button that filters available trips.

**2. Available Rides & Route Map:**

Display a list of dynamic mock rides based on the search criteria.

Each ride card must show: اسم شركة النقل, موعد المغادرة/الوصول, المدة, سعر التذكرة بالجنيه, والمقاعد المتاحة.

Add 'احجز الآن' button on each card.

[Map Feature] Integrate an interactive map of Egypt using Leaflet and react-leaflet. The map must be centered on Egypt lat: 26.8206, lng: 30.8025 with zoom 6. Show all Egyptian governorate borders. When a user hovers over or selects a ride, the map should visually draw the route/line connecting the 'Departure governorate' to the 'Destination governorate' with custom markers for both locations. Use real coordinates for major Egyptian cities like القاهرة 30.0444,31.2357, الإسكندرية 31.2001,29.9187, أسوان 24.0889,32.8998, الأقصر 25.6872,32.6396, شرم الشيخ 27.9158,34.3300, الغردقة 27.2579,33.8116.

**3. Interactive Seat Selection:**

A visual, interactive grid layout representing the bus interior (e.g., 2x2 rows with an aisle in the middle).

Color-code the seats: متاح (Green/White), محدد (Blue), and محجوز مسبقاً (Gray/Disabled).

Automatically update the total price in real-time as the user selects or deselects seats. Display total as: الإجمالي: 300 جنيه مصري

**4. Passenger Details & Checkout:**

A form to collect passenger details: الاسم بالكامل, رقم الموبايل, والبريد الإلكتروني. Add validation for Egyptian phone numbers.

A booking summary sidebar showing selected route, date, time, seat numbers, and total fair.

A 'تأكيد الحجز' button that simulates a successful payment/reservation and saves the booking to Google Sheets using the Google Sheets connector in a tab named 'Bookings'. Columns: Booking ID, الاسم, الموبايل, البريد, من, إلى, التاريخ, المقاعد, الإجمالي, شركة النقل, وقت الحجز.

**5. Booking Confirmation & Live Tracking Ticket:**

A success state showing a beautiful digital ticket with a mock QR Code, Booking ID, and all trip details.

[Live Map Tracking] Include a 'التتبع المباشر' section on the ticket page featuring a map of Egypt that shows the current simulated real-time location of the bus moving along the route between the two Egyptian governorates. Update position every 3 seconds and show ETA in Arabic: 'الوصول المتوقع خلال 45 دقيقة'.

**6. Admin Analytics Dashboard:**

Add a new separate '/dashboard' page called 'لوحة التحكم'. This page requires login first.

Use the Google Sheets connector to read all booking data from the Google Sheet tab named 'Bookings'.

The dashboard must display:

1. 4 KPI Cards: إجمالي الإيرادات, إجمالي الحجوزات, عدد الركاب, متوسط سعر التذكرة

2. Bar Chart: أعلى 5 خطوط سير من حيث عدد الحجوزات 

3. Line Chart: المبيعات خلال آخر 30 يوم

4. Pie Chart: توزيع الحجوزات حسب شركة النقل

5. جدول تفصيلي بكل الحجوزات مع Search و Filter بالتاريخ والمحافظة وتصدير Excel

6. زر 'تحديث البيانات' عشان يعمل Refresh من Google Sheets

Make all charts interactive with tooltips in Arabic. Use Recharts library.

**7. Admin Login:**

Create /login page. Username: admin, Password: 123456. If correct, redirect to /dashboard. If wrong show error: 'بيانات الدخول غير صحيحة'. Store login state in localStorage.

**Design Style:** Use a trustworthy and modern color palette: primary deep blue #1E40AF, accent emerald #10B981, background clean white #FFFFFF, text #1F2937. Smooth transitions, interactive hover states, shadows, and rounded corners. Ensure user experience is seamless and intuitive for Arabic users. Make it fully responsive for mobile.

*قبل ما تدوس Send اتأكد:*

1. كونكتور `Google Sheets` متفعل عندك في Lovable

2. عامل Google Sheet فاضي وفيه Tab اسمه `Bookings` بالظبط

لو طلع أي Error ابعتهولي وأصلحهولك فوراً.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://easy-ride-egypt.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d33971ca-6c4a-440e-8f4f-ce24c75097ef).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
