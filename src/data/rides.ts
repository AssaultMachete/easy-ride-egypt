export interface Ride {
  id: string;
  company: string;
  from: string;
  to: string;
  departure: string; // HH:MM
  arrival: string;
  durationMin: number;
  price: number;
  availableSeats: number;
  totalSeats: number;
  reservedSeats: number[];
}

const COMPANIES = ["Go Bus", "Blue Bus", "West & Mid Delta", "Super Jet", "East Delta"];

interface Route {
  from: string;
  to: string;
  dur: number;
  price: number;
}

const ROUTES: Route[] = [
  { from: "القاهرة", to: "الإسكندرية", dur: 180, price: 180 },
  { from: "القاهرة", to: "الأقصر", dur: 600, price: 350 },
  { from: "القاهرة", to: "اسوان", dur: 720, price: 420 },
  { from: "القاهرة", to: "البحر الأحمر", dur: 360, price: 250 },
  { from: "القاهرة", to: "جنوب سيناء", dur: 480, price: 320 },
  { from: "القاهرة", to: "مطروح", dur: 360, price: 270 },
  { from: "القاهرة", to: "الفيوم", dur: 120, price: 90 },
  { from: "القاهرة", to: "المنيا", dur: 240, price: 150 },
  { from: "القاهرة", to: "اسيوط", dur: 360, price: 200 },
  { from: "القاهرة", to: "سوهاج", dur: 480, price: 240 },
  { from: "الإسكندرية", to: "القاهرة", dur: 180, price: 180 },
  { from: "الإسكندرية", to: "مطروح", dur: 240, price: 160 },
  { from: "الإسكندرية", to: "البحر الأحمر", dur: 540, price: 330 },
  { from: "الجيزة", to: "الأقصر", dur: 600, price: 340 },
  { from: "الجيزة", to: "البحر الأحمر", dur: 360, price: 240 },
  { from: "بورسعيد", to: "القاهرة", dur: 240, price: 130 },
  { from: "السويس", to: "جنوب سيناء", dur: 240, price: 150 },
  { from: "الأقصر", to: "اسوان", dur: 180, price: 110 },
  { from: "اسيوط", to: "القاهرة", dur: 360, price: 200 },
  { from: "طنطا", to: "القاهرة", dur: 120, price: 80 },
];

function addMinutes(hhmm: string, mins: number): string {
  const [h, m] = hhmm.split(":").map(Number);
  const total = h * 60 + m + mins;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

let _rides: Ride[] | null = null;

export function getAllRides(): Ride[] {
  if (_rides) return _rides;
  const departures = ["06:00", "09:30", "13:00", "16:30", "20:00", "23:30"];
  const list: Ride[] = [];
  let id = 1;
  for (const r of ROUTES) {
    for (let i = 0; i < 3; i++) {
      const company = COMPANIES[(id + i) % COMPANIES.length];
      const dep = departures[(id + i) % departures.length];
      const totalSeats = 40;
      const reserved: number[] = [];
      const reservedCount = Math.floor(Math.random() * 15) + 5;
      while (reserved.length < reservedCount) {
        const s = Math.floor(Math.random() * totalSeats) + 1;
        if (!reserved.includes(s)) reserved.push(s);
      }
      list.push({
        id: `R${String(id).padStart(4, "0")}`,
        company,
        from: r.from,
        to: r.to,
        departure: dep,
        arrival: addMinutes(dep, r.dur),
        durationMin: r.dur,
        price: r.price + (i - 1) * 20,
        totalSeats,
        reservedSeats: reserved,
        availableSeats: totalSeats - reserved.length,
      });
      id++;
    }
  }
  _rides = list;
  return list;
}

export function getRideById(id: string): Ride | undefined {
  return getAllRides().find((r) => r.id === id);
}
