import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export interface RideRow {
  id: string;
  from_location: string;
  to_location: string;
  departure_time: string;
  arrival_time: string;
  duration_min: number;
  price: number;
  total_seats: number;
  driver_id: string | null;
}

export const listRides = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabaseAdmin
    .from("rides")
    .select("id, from_location, to_location, departure_time, arrival_time, duration_min, price, total_seats, driver_id")
    .eq("active", true)
    .order("departure_time");
  if (error) {
    console.error("listRides", error);
    return { rides: [] as RideRow[], error: error.message };
  }
  return { rides: (data ?? []) as RideRow[], error: null };
});

export const getRide = createServerFn({ method: "GET" })
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const { data: row, error } = await supabaseAdmin
      .from("rides")
      .select("id, from_location, to_location, departure_time, arrival_time, duration_min, price, total_seats, driver_id")
      .eq("id", data.id)
      .maybeSingle();
    if (error) {
      console.error("getRide", error);
      return { ride: null as RideRow | null, error: error.message };
    }
    return { ride: row as RideRow | null, error: null };
  });
