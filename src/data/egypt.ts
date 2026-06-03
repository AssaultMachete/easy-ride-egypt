// كل محافظات مصر ومدنها/مراكزها الرئيسية مع الإحداثيات التقريبية.
export interface Location {
  name: string;
  lat: number;
  lng: number;
  governorate: string;
}

export interface Governorate {
  name: string;
  lat: number;
  lng: number;
}

// قائمة المواقع: كل صف مدينة/مركز داخل محافظة
export const LOCATIONS: Location[] = [
  // القاهرة
  { name: "وسط البلد", lat: 30.0444, lng: 31.2357, governorate: "القاهرة" },
  { name: "مدينة نصر", lat: 30.0566, lng: 31.3300, governorate: "القاهرة" },
  { name: "مصر الجديدة", lat: 30.0871, lng: 31.3289, governorate: "القاهرة" },
  { name: "المعادي", lat: 29.9603, lng: 31.2569, governorate: "القاهرة" },
  { name: "حلوان", lat: 29.8410, lng: 31.3340, governorate: "القاهرة" },
  { name: "التجمع الخامس", lat: 30.0080, lng: 31.4310, governorate: "القاهرة" },

  // الجيزة
  { name: "الجيزة", lat: 30.0131, lng: 31.2089, governorate: "الجيزة" },
  { name: "6 أكتوبر", lat: 29.9381, lng: 30.9136, governorate: "الجيزة" },
  { name: "الشيخ زايد", lat: 30.0444, lng: 30.9760, governorate: "الجيزة" },
  { name: "الهرم", lat: 29.9870, lng: 31.1450, governorate: "الجيزة" },
  { name: "البدرشين", lat: 29.8460, lng: 31.2730, governorate: "الجيزة" },
  { name: "أوسيم", lat: 30.1150, lng: 31.1380, governorate: "الجيزة" },

  // القليوبية
  { name: "بنها", lat: 30.4667, lng: 31.1833, governorate: "القليوبية" },
  { name: "شبرا الخيمة", lat: 30.1286, lng: 31.2440, governorate: "القليوبية" },
  { name: "قليوب", lat: 30.1790, lng: 31.2080, governorate: "القليوبية" },
  { name: "القناطر الخيرية", lat: 30.1940, lng: 31.1330, governorate: "القليوبية" },

  // الإسكندرية
  { name: "محطة الرمل", lat: 31.1975, lng: 29.8925, governorate: "الإسكندرية" },
  { name: "سموحة", lat: 31.2150, lng: 29.9420, governorate: "الإسكندرية" },
  { name: "العامرية", lat: 31.0050, lng: 29.7960, governorate: "الإسكندرية" },
  { name: "برج العرب", lat: 30.9170, lng: 29.5390, governorate: "الإسكندرية" },
  { name: "المنتزه", lat: 31.2880, lng: 30.0150, governorate: "الإسكندرية" },

  // البحيرة
  { name: "دمنهور", lat: 31.0341, lng: 30.4682, governorate: "البحيرة" },
  { name: "كفر الدوار", lat: 31.1340, lng: 30.1290, governorate: "البحيرة" },
  { name: "رشيد", lat: 31.3990, lng: 30.4160, governorate: "البحيرة" },
  { name: "إيتاي البارود", lat: 30.8780, lng: 30.6360, governorate: "البحيرة" },

  // الغربية
  { name: "طنطا", lat: 30.7865, lng: 31.0004, governorate: "الغربية" },
  { name: "المحلة الكبرى", lat: 30.9700, lng: 31.1670, governorate: "الغربية" },
  { name: "كفر الزيات", lat: 30.8240, lng: 30.8150, governorate: "الغربية" },
  { name: "زفتى", lat: 30.7120, lng: 31.2480, governorate: "الغربية" },

  // المنوفية
  { name: "شبين الكوم", lat: 30.5550, lng: 31.0090, governorate: "المنوفية" },
  { name: "منوف", lat: 30.4660, lng: 30.9320, governorate: "المنوفية" },
  { name: "السادات", lat: 30.3640, lng: 30.5290, governorate: "المنوفية" },
  { name: "أشمون", lat: 30.2970, lng: 30.9760, governorate: "المنوفية" },

  // كفر الشيخ
  { name: "كفر الشيخ", lat: 31.1117, lng: 30.9398, governorate: "كفر الشيخ" },
  { name: "دسوق", lat: 31.1310, lng: 30.6470, governorate: "كفر الشيخ" },
  { name: "بلطيم", lat: 31.5560, lng: 31.0900, governorate: "كفر الشيخ" },

  // الدقهلية
  { name: "المنصورة", lat: 31.0409, lng: 31.3785, governorate: "الدقهلية" },
  { name: "ميت غمر", lat: 30.7180, lng: 31.2580, governorate: "الدقهلية" },
  { name: "طلخا", lat: 31.0540, lng: 31.3760, governorate: "الدقهلية" },
  { name: "بلقاس", lat: 31.2150, lng: 31.3560, governorate: "الدقهلية" },

  // دمياط
  { name: "دمياط", lat: 31.4165, lng: 31.8133, governorate: "دمياط" },
  { name: "دمياط الجديدة", lat: 31.4410, lng: 31.6700, governorate: "دمياط" },
  { name: "فارسكور", lat: 31.3300, lng: 31.7220, governorate: "دمياط" },

  // الشرقية
  { name: "الزقازيق", lat: 30.5877, lng: 31.5020, governorate: "الشرقية" },
  { name: "بلبيس", lat: 30.4200, lng: 31.5610, governorate: "الشرقية" },
  { name: "العاشر من رمضان", lat: 30.3000, lng: 31.7400, governorate: "الشرقية" },
  { name: "أبو حماد", lat: 30.5340, lng: 31.6720, governorate: "الشرقية" },

  // بورسعيد
  { name: "بورسعيد", lat: 31.2653, lng: 32.3019, governorate: "بورسعيد" },
  { name: "بورفؤاد", lat: 31.2480, lng: 32.3230, governorate: "بورسعيد" },

  // الإسماعيلية
  { name: "الإسماعيلية", lat: 30.5965, lng: 32.2715, governorate: "الإسماعيلية" },
  { name: "فايد", lat: 30.3187, lng: 32.3019, governorate: "الإسماعيلية" },
  { name: "القنطرة شرق", lat: 30.8584, lng: 32.3306, governorate: "الإسماعيلية" },
  { name: "القنطرة غرب", lat: 30.8636, lng: 32.3170, governorate: "الإسماعيلية" },
  { name: "التل الكبير", lat: 30.5500, lng: 31.8167, governorate: "الإسماعيلية" },
  { name: "أبو صوير", lat: 30.5500, lng: 32.0833, governorate: "الإسماعيلية" },
  { name: "القصاصين", lat: 30.5667, lng: 31.9333, governorate: "الإسماعيلية" },

  // السويس
  { name: "السويس", lat: 29.9668, lng: 32.5498, governorate: "السويس" },
  { name: "عتاقة", lat: 29.9290, lng: 32.4870, governorate: "السويس" },

  // شمال سيناء
  { name: "العريش", lat: 31.1313, lng: 33.7984, governorate: "شمال سيناء" },
  { name: "بئر العبد", lat: 31.0170, lng: 33.0140, governorate: "شمال سيناء" },
  { name: "الشيخ زويد", lat: 31.2120, lng: 34.1130, governorate: "شمال سيناء" },

  // جنوب سيناء
  { name: "الطور", lat: 28.2416, lng: 33.6220, governorate: "جنوب سيناء" },
  { name: "شرم الشيخ", lat: 27.9158, lng: 34.3300, governorate: "جنوب سيناء" },
  { name: "دهب", lat: 28.5090, lng: 34.5130, governorate: "جنوب سيناء" },
  { name: "نويبع", lat: 29.0340, lng: 34.6620, governorate: "جنوب سيناء" },

  // البحر الأحمر
  { name: "الغردقة", lat: 27.2579, lng: 33.8116, governorate: "البحر الأحمر" },
  { name: "سفاجا", lat: 26.7530, lng: 33.9350, governorate: "البحر الأحمر" },
  { name: "القصير", lat: 26.1040, lng: 34.2770, governorate: "البحر الأحمر" },
  { name: "رأس غارب", lat: 28.3540, lng: 33.0760, governorate: "البحر الأحمر" },

  // مطروح
  { name: "مرسى مطروح", lat: 31.3543, lng: 27.2373, governorate: "مطروح" },
  { name: "العلمين", lat: 30.8330, lng: 28.9500, governorate: "مطروح" },
  { name: "السلوم", lat: 31.5670, lng: 25.1530, governorate: "مطروح" },
  { name: "سيوة", lat: 29.2030, lng: 25.5190, governorate: "مطروح" },

  // الفيوم
  { name: "الفيوم", lat: 29.3084, lng: 30.8428, governorate: "الفيوم" },
  { name: "سنورس", lat: 29.4080, lng: 30.8690, governorate: "الفيوم" },
  { name: "إطسا", lat: 29.1410, lng: 30.7860, governorate: "الفيوم" },

  // بني سويف
  { name: "بني سويف", lat: 29.0661, lng: 31.0994, governorate: "بني سويف" },
  { name: "الواسطى", lat: 29.3340, lng: 31.2010, governorate: "بني سويف" },
  { name: "ببا", lat: 28.9290, lng: 30.9760, governorate: "بني سويف" },

  // المنيا
  { name: "المنيا", lat: 28.1099, lng: 30.7503, governorate: "المنيا" },
  { name: "ملوي", lat: 27.7310, lng: 30.8410, governorate: "المنيا" },
  { name: "بني مزار", lat: 28.5040, lng: 30.8010, governorate: "المنيا" },
  { name: "مغاغة", lat: 28.6480, lng: 30.8470, governorate: "المنيا" },

  // أسيوط
  { name: "أسيوط", lat: 27.1809, lng: 31.1837, governorate: "أسيوط" },
  { name: "ديروط", lat: 27.5560, lng: 30.8120, governorate: "أسيوط" },
  { name: "أبنوب", lat: 27.2660, lng: 31.1540, governorate: "أسيوط" },
  { name: "القوصية", lat: 27.4400, lng: 30.8160, governorate: "أسيوط" },

  // سوهاج
  { name: "سوهاج", lat: 26.5569, lng: 31.6948, governorate: "سوهاج" },
  { name: "أخميم", lat: 26.5640, lng: 31.7470, governorate: "سوهاج" },
  { name: "جرجا", lat: 26.3380, lng: 31.8910, governorate: "سوهاج" },
  { name: "طهطا", lat: 26.7690, lng: 31.5010, governorate: "سوهاج" },

  // قنا
  { name: "قنا", lat: 26.1551, lng: 32.7160, governorate: "قنا" },
  { name: "نجع حمادي", lat: 26.0490, lng: 32.2390, governorate: "قنا" },
  { name: "قوص", lat: 25.9160, lng: 32.7600, governorate: "قنا" },
  { name: "دشنا", lat: 26.1340, lng: 32.4720, governorate: "قنا" },

  // الأقصر
  { name: "الأقصر", lat: 25.6872, lng: 32.6396, governorate: "الأقصر" },
  { name: "إسنا", lat: 25.2930, lng: 32.5540, governorate: "الأقصر" },
  { name: "أرمنت", lat: 25.6160, lng: 32.5360, governorate: "الأقصر" },

  // أسوان
  { name: "أسوان", lat: 24.0889, lng: 32.8998, governorate: "أسوان" },
  { name: "كوم أمبو", lat: 24.4760, lng: 32.9460, governorate: "أسوان" },
  { name: "إدفو", lat: 24.9780, lng: 32.8730, governorate: "أسوان" },

  // الوادي الجديد
  { name: "الخارجة", lat: 25.4514, lng: 30.5467, governorate: "الوادي الجديد" },
  { name: "الداخلة", lat: 25.6920, lng: 28.9530, governorate: "الوادي الجديد" },
  { name: "الفرافرة", lat: 27.0580, lng: 27.9700, governorate: "الوادي الجديد" },

  // ===== ضواحي ومناطق إضافية =====
  // القاهرة
  { name: "الزمالك", lat: 30.0610, lng: 31.2197, governorate: "القاهرة" },
  { name: "المقطم", lat: 29.9890, lng: 31.3030, governorate: "القاهرة" },
  { name: "عين شمس", lat: 30.1310, lng: 31.3270, governorate: "القاهرة" },
  { name: "المطرية", lat: 30.1230, lng: 31.3110, governorate: "القاهرة" },
  { name: "شبرا", lat: 30.0750, lng: 31.2440, governorate: "القاهرة" },
  { name: "السيدة زينب", lat: 30.0290, lng: 31.2360, governorate: "القاهرة" },
  { name: "العباسية", lat: 30.0700, lng: 31.2820, governorate: "القاهرة" },
  { name: "الزيتون", lat: 30.1110, lng: 31.3070, governorate: "القاهرة" },
  { name: "البساتين", lat: 29.9810, lng: 31.2790, governorate: "القاهرة" },
  { name: "الرحاب", lat: 30.0590, lng: 31.4910, governorate: "القاهرة" },
  { name: "مدينتي", lat: 30.1010, lng: 31.6190, governorate: "القاهرة" },
  { name: "العاصمة الإدارية", lat: 30.0080, lng: 31.7460, governorate: "القاهرة" },

  // الجيزة
  { name: "الدقي", lat: 30.0380, lng: 31.2120, governorate: "الجيزة" },
  { name: "المهندسين", lat: 30.0610, lng: 31.2010, governorate: "الجيزة" },
  { name: "العجوزة", lat: 30.0560, lng: 31.2050, governorate: "الجيزة" },
  { name: "فيصل", lat: 29.9920, lng: 31.1560, governorate: "الجيزة" },
  { name: "بولاق الدكرور", lat: 30.0340, lng: 31.1980, governorate: "الجيزة" },
  { name: "العياط", lat: 29.6160, lng: 31.2540, governorate: "الجيزة" },
  { name: "الصف", lat: 29.5710, lng: 31.2840, governorate: "الجيزة" },
  { name: "حدائق أكتوبر", lat: 29.9510, lng: 30.9590, governorate: "الجيزة" },

  // القليوبية
  { name: "طوخ", lat: 30.3520, lng: 31.2010, governorate: "القليوبية" },
  { name: "كفر شكر", lat: 30.5560, lng: 31.2540, governorate: "القليوبية" },
  { name: "الخانكة", lat: 30.2080, lng: 31.3650, governorate: "القليوبية" },
  { name: "العبور", lat: 30.2280, lng: 31.4700, governorate: "القليوبية" },
  { name: "شبين القناطر", lat: 30.3060, lng: 31.3270, governorate: "القليوبية" },

  // الإسكندرية
  { name: "العجمي", lat: 31.0930, lng: 29.7670, governorate: "الإسكندرية" },
  { name: "سيدي بشر", lat: 31.2580, lng: 29.9970, governorate: "الإسكندرية" },
  { name: "محرم بك", lat: 31.1900, lng: 29.9090, governorate: "الإسكندرية" },
  { name: "العصافرة", lat: 31.2670, lng: 30.0030, governorate: "الإسكندرية" },
  { name: "ميامي", lat: 31.2730, lng: 30.0080, governorate: "الإسكندرية" },
  { name: "اللبان", lat: 31.1950, lng: 29.8830, governorate: "الإسكندرية" },

  // البحيرة
  { name: "أبو حمص", lat: 31.0930, lng: 30.3120, governorate: "البحيرة" },
  { name: "كوم حمادة", lat: 30.7620, lng: 30.6970, governorate: "البحيرة" },
  { name: "الدلنجات", lat: 30.8200, lng: 30.5390, governorate: "البحيرة" },
  { name: "حوش عيسى", lat: 30.9020, lng: 30.2890, governorate: "البحيرة" },
  { name: "أبو المطامير", lat: 30.9290, lng: 30.1750, governorate: "البحيرة" },

  // الغربية
  { name: "سمنود", lat: 30.9590, lng: 31.2480, governorate: "الغربية" },
  { name: "بسيون", lat: 30.9380, lng: 30.9410, governorate: "الغربية" },
  { name: "قطور", lat: 30.9780, lng: 30.9560, governorate: "الغربية" },
  { name: "السنطة", lat: 30.7910, lng: 31.1370, governorate: "الغربية" },

  // المنوفية
  { name: "تلا", lat: 30.6790, lng: 30.9430, governorate: "المنوفية" },
  { name: "بركة السبع", lat: 30.6450, lng: 31.0860, governorate: "المنوفية" },
  { name: "قويسنا", lat: 30.5630, lng: 31.1550, governorate: "المنوفية" },
  { name: "الباجور", lat: 30.4310, lng: 31.0330, governorate: "المنوفية" },

  // كفر الشيخ
  { name: "فوه", lat: 31.2050, lng: 30.5510, governorate: "كفر الشيخ" },
  { name: "مطوبس", lat: 31.2390, lng: 30.5670, governorate: "كفر الشيخ" },
  { name: "سيدي سالم", lat: 31.2660, lng: 30.7900, governorate: "كفر الشيخ" },
  { name: "الحامول", lat: 31.3160, lng: 31.1640, governorate: "كفر الشيخ" },
  { name: "بيلا", lat: 31.2200, lng: 31.2050, governorate: "كفر الشيخ" },

  // الدقهلية
  { name: "أجا", lat: 30.9430, lng: 31.2920, governorate: "الدقهلية" },
  { name: "السنبلاوين", lat: 30.8800, lng: 31.4570, governorate: "الدقهلية" },
  { name: "منية النصر", lat: 31.0860, lng: 31.6010, governorate: "الدقهلية" },
  { name: "دكرنس", lat: 31.0930, lng: 31.5950, governorate: "الدقهلية" },
  { name: "شربين", lat: 31.1880, lng: 31.5260, governorate: "الدقهلية" },
  { name: "المطرية (دمياط)", lat: 31.1780, lng: 31.8470, governorate: "الدقهلية" },

  // دمياط
  { name: "كفر سعد", lat: 31.3640, lng: 31.6580, governorate: "دمياط" },
  { name: "رأس البر", lat: 31.5060, lng: 31.8390, governorate: "دمياط" },
  { name: "الزرقا", lat: 31.3970, lng: 31.6010, governorate: "دمياط" },

  // الشرقية
  { name: "منيا القمح", lat: 30.4670, lng: 31.4540, governorate: "الشرقية" },
  { name: "ههيا", lat: 30.6660, lng: 31.5910, governorate: "الشرقية" },
  { name: "أبو كبير", lat: 30.7290, lng: 31.6700, governorate: "الشرقية" },
  { name: "فاقوس", lat: 30.7280, lng: 31.7980, governorate: "الشرقية" },
  { name: "ديرب نجم", lat: 30.7990, lng: 31.5510, governorate: "الشرقية" },
  { name: "كفر صقر", lat: 30.7910, lng: 31.6230, governorate: "الشرقية" },

  // بورسعيد
  { name: "حي الزهور", lat: 31.2400, lng: 32.2840, governorate: "بورسعيد" },
  { name: "حي الضواحي", lat: 31.2210, lng: 32.2700, governorate: "بورسعيد" },

  // الإسماعيلية
  { name: "أبو سلطان", lat: 30.4380, lng: 32.3260, governorate: "الإسماعيلية" },
  { name: "سرابيوم", lat: 30.4250, lng: 32.3260, governorate: "الإسماعيلية" },

  // السويس
  { name: "الأربعين", lat: 29.9740, lng: 32.5460, governorate: "السويس" },
  { name: "فيصل (السويس)", lat: 29.9810, lng: 32.5290, governorate: "السويس" },

  // شمال سيناء
  { name: "الحسنة", lat: 30.4810, lng: 33.7960, governorate: "شمال سيناء" },
  { name: "رفح", lat: 31.2870, lng: 34.2540, governorate: "شمال سيناء" },

  // جنوب سيناء
  { name: "أبو رديس", lat: 28.8870, lng: 33.1850, governorate: "جنوب سيناء" },
  { name: "رأس سدر", lat: 29.5890, lng: 32.7170, governorate: "جنوب سيناء" },
  { name: "سانت كاترين", lat: 28.5560, lng: 33.9750, governorate: "جنوب سيناء" },

  // البحر الأحمر
  { name: "مرسى علم", lat: 25.0680, lng: 34.8900, governorate: "البحر الأحمر" },
  { name: "الجونة", lat: 27.3940, lng: 33.6780, governorate: "البحر الأحمر" },
  { name: "حلايب", lat: 22.2200, lng: 36.6330, governorate: "البحر الأحمر" },

  // مطروح
  { name: "الضبعة", lat: 31.0290, lng: 28.4380, governorate: "مطروح" },
  { name: "الحمام", lat: 30.8230, lng: 29.2510, governorate: "مطروح" },
  { name: "النجيلة", lat: 31.0490, lng: 27.6520, governorate: "مطروح" },

  // الفيوم
  { name: "طامية", lat: 29.4830, lng: 30.9650, governorate: "الفيوم" },
  { name: "يوسف الصديق", lat: 29.2070, lng: 30.6700, governorate: "الفيوم" },

  // بني سويف
  { name: "الفشن", lat: 28.8160, lng: 30.8870, governorate: "بني سويف" },
  { name: "ناصر", lat: 28.9750, lng: 30.8590, governorate: "بني سويف" },
  { name: "سمسطا", lat: 28.6940, lng: 30.7150, governorate: "بني سويف" },

  // المنيا
  { name: "سمالوط", lat: 28.3120, lng: 30.7100, governorate: "المنيا" },
  { name: "مطاي", lat: 28.4290, lng: 30.7740, governorate: "المنيا" },
  { name: "أبو قرقاص", lat: 27.9300, lng: 30.8350, governorate: "المنيا" },
  { name: "دير مواس", lat: 27.6420, lng: 30.8470, governorate: "المنيا" },

  // أسيوط
  { name: "منفلوط", lat: 27.3110, lng: 30.9710, governorate: "أسيوط" },
  { name: "أبو تيج", lat: 27.0470, lng: 31.3170, governorate: "أسيوط" },
  { name: "ساحل سليم", lat: 27.0470, lng: 31.3170, governorate: "أسيوط" },
  { name: "البداري", lat: 26.9930, lng: 31.4150, governorate: "أسيوط" },

  // سوهاج
  { name: "البلينا", lat: 26.2360, lng: 32.0010, governorate: "سوهاج" },
  { name: "المراغة", lat: 26.6900, lng: 31.6010, governorate: "سوهاج" },
  { name: "جهينة", lat: 26.6710, lng: 31.4910, governorate: "سوهاج" },
  { name: "ساقلتة", lat: 26.5530, lng: 31.5560, governorate: "سوهاج" },

  // قنا
  { name: "أبو تشت", lat: 26.1230, lng: 32.1490, governorate: "قنا" },
  { name: "فرشوط", lat: 26.0510, lng: 32.1610, governorate: "قنا" },
  { name: "نقادة", lat: 25.9170, lng: 32.7170, governorate: "قنا" },
  { name: "أبنوب (قنا)", lat: 26.0710, lng: 32.5860, governorate: "قنا" },

  // الأقصر
  { name: "الزينية", lat: 25.7860, lng: 32.6520, governorate: "الأقصر" },
  { name: "البياضية", lat: 25.6440, lng: 32.6230, governorate: "الأقصر" },
  { name: "القرنة", lat: 25.7290, lng: 32.6090, governorate: "الأقصر" },

  // أسوان
  { name: "دراو", lat: 24.4060, lng: 32.9290, governorate: "أسوان" },
  { name: "نصر النوبة", lat: 23.9690, lng: 32.8780, governorate: "أسوان" },
  { name: "أبو سمبل", lat: 22.3370, lng: 31.6260, governorate: "أسوان" },

  // الوادي الجديد
  { name: "باريس", lat: 24.6700, lng: 30.6010, governorate: "الوادي الجديد" },
  { name: "بلاط", lat: 25.5650, lng: 29.2650, governorate: "الوادي الجديد" },
];

export const GOVERNORATES: Governorate[] = (() => {
  const map = new Map<string, Location[]>();
  for (const loc of LOCATIONS) {
    if (!map.has(loc.governorate)) map.set(loc.governorate, []);
    map.get(loc.governorate)!.push(loc);
  }
  return Array.from(map.entries()).map(([name, locs]) => ({
    name,
    lat: locs.reduce((a, l) => a + l.lat, 0) / locs.length,
    lng: locs.reduce((a, l) => a + l.lng, 0) / locs.length,
  }));
})();

export const findLocation = (name: string): Location | undefined =>
  LOCATIONS.find((l) => l.name === name);

export const locationsByGovernorate = (governorate: string): Location[] =>
  LOCATIONS.filter((l) => l.governorate === governorate);
