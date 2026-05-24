export interface Governorate {
  name: string;
  lat: number;
  lng: number;
}

export const GOVERNORATES: Governorate[] = [
  { name: "القاهرة", lat: 30.0444, lng: 31.2357 },
  { name: "الجيزة", lat: 30.0131, lng: 31.2089 },
  { name: "الإسكندرية", lat: 31.2001, lng: 29.9187 },
  { name: "الدقهلية", lat: 31.0364, lng: 31.3807 },
  { name: "البحر الأحمر", lat: 27.2579, lng: 33.8116 },
  { name: "البحيرة", lat: 30.8481, lng: 30.3436 },
  { name: "الفيوم", lat: 29.3084, lng: 30.8428 },
  { name: "الغربية", lat: 30.8754, lng: 31.0335 },
  { name: "الإسماعيلية", lat: 30.5965, lng: 32.2715 },
  { name: "المنوفية", lat: 30.5972, lng: 30.9876 },
  { name: "المنيا", lat: 28.0871, lng: 30.7618 },
  { name: "القليوبية", lat: 30.4316, lng: 31.2085 },
  { name: "الوادي الجديد", lat: 25.4475, lng: 30.5587 },
  { name: "السويس", lat: 29.9668, lng: 32.5498 },
  { name: "اسوان", lat: 24.0889, lng: 32.8998 },
  { name: "اسيوط", lat: 27.181, lng: 31.1837 },
  { name: "بني سويف", lat: 29.0661, lng: 31.0994 },
  { name: "بورسعيد", lat: 31.2653, lng: 32.3019 },
  { name: "دمياط", lat: 31.4165, lng: 31.8133 },
  { name: "الشرقية", lat: 30.7327, lng: 31.7195 },
  { name: "جنوب سيناء", lat: 27.9158, lng: 34.33 },
  { name: "كفر الشيخ", lat: 31.1118, lng: 30.9398 },
  { name: "مطروح", lat: 31.3543, lng: 27.2373 },
  { name: "الأقصر", lat: 25.6872, lng: 32.6396 },
  { name: "قنا", lat: 26.1551, lng: 32.7160 },
  { name: "شمال سيناء", lat: 31.1313, lng: 33.798 },
  { name: "سوهاج", lat: 26.5569, lng: 31.6948 },
];

export const findGov = (name: string): Governorate | undefined =>
  GOVERNORATES.find((g) => g.name === name);
