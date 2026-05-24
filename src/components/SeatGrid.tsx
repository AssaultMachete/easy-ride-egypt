import { cn } from "@/lib/utils";

interface SeatGridProps {
  totalSeats: number; // 40
  reservedSeats: number[];
  selectedSeats: number[];
  onToggle: (seat: number) => void;
}

export function SeatGrid({ totalSeats, reservedSeats, selectedSeats, onToggle }: SeatGridProps) {
  // 10 rows of 4 (2-aisle-2)
  const rows = Math.ceil(totalSeats / 4);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-4 text-xs flex-wrap">
        <Legend color="bg-white border-2 border-primary/30" label="متاح" />
        <Legend color="bg-primary" label="محدد" />
        <Legend color="bg-muted-foreground/40" label="محجوز" />
      </div>
      <div className="mx-auto max-w-sm rounded-2xl border-2 bg-card p-4 shadow-sm">
        <div className="mb-3 text-center text-xs text-muted-foreground border-b pb-2">
          🚌 مقدمة الأتوبيس
        </div>
        <div className="space-y-2">
          {Array.from({ length: rows }).map((_, rowIdx) => {
            const base = rowIdx * 4;
            const seats = [base + 1, base + 2, base + 3, base + 4].filter((n) => n <= totalSeats);
            return (
              <div key={rowIdx} className="flex items-center justify-between gap-1">
                <div className="flex gap-1">
                  {seats.slice(0, 2).map((s) => (
                    <Seat
                      key={s}
                      n={s}
                      reserved={reservedSeats.includes(s)}
                      selected={selectedSeats.includes(s)}
                      onToggle={onToggle}
                    />
                  ))}
                </div>
                <span className="w-4 text-center text-[10px] text-muted-foreground">|</span>
                <div className="flex gap-1">
                  {seats.slice(2, 4).map((s) => (
                    <Seat
                      key={s}
                      n={s}
                      reserved={reservedSeats.includes(s)}
                      selected={selectedSeats.includes(s)}
                      onToggle={onToggle}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Seat({
  n,
  reserved,
  selected,
  onToggle,
}: {
  n: number;
  reserved: boolean;
  selected: boolean;
  onToggle: (n: number) => void;
}) {
  return (
    <button
      type="button"
      disabled={reserved}
      onClick={() => onToggle(n)}
      className={cn(
        "h-10 w-10 rounded-md text-xs font-semibold transition-all border-2",
        reserved && "bg-muted-foreground/30 text-muted-foreground cursor-not-allowed border-transparent",
        !reserved && !selected && "bg-white border-primary/30 hover:border-primary text-foreground",
        selected && "bg-primary text-primary-foreground border-primary scale-105 shadow",
      )}
      aria-label={`مقعد ${n}`}
    >
      {n}
    </button>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("inline-block h-4 w-4 rounded", color)} />
      <span>{label}</span>
    </div>
  );
}
