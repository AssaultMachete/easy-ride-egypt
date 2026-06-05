import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export interface NotificationRow {
  id: string;
  type: string;
  title: string;
  body: string;
  booking_id: string | null;
  ride_id: string | null;
  read: boolean;
  created_at: string;
}

export const listNotifications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { data, error } = await supabaseAdmin
      .from("notifications")
      .select("id, type, title, body, booking_id, ride_id, read, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      console.error("listNotifications", error);
      throw new Error(error.message);
    }
    const list = (data ?? []) as NotificationRow[];
    return { notifications: list, unread: list.filter((n) => !n.read).length };
  });

export const markNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { error } = await supabaseAdmin
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId)
      .eq("read", false);
    if (error) {
      console.error("markNotificationsRead", error);
      throw new Error(error.message);
    }
    return { ok: true };
  });
