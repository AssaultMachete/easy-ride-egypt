export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          created_at: string
          id: string
          passenger_name: string
          passenger_phone: string
          payment_method: string
          payment_status: string
          ride_date: string
          ride_id: string
          seats: string
          seats_count: number
          status: string
          total: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          passenger_name: string
          passenger_phone: string
          payment_method?: string
          payment_status?: string
          ride_date: string
          ride_id: string
          seats: string
          seats_count?: number
          status?: string
          total: number
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          passenger_name?: string
          passenger_phone?: string
          payment_method?: string
          payment_status?: string
          ride_date?: string
          ride_id?: string
          seats?: string
          seats_count?: number
          status?: string
          total?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          bus_number: string | null
          created_at: string
          driver_license_image_path: string | null
          full_name: string
          id: string
          license_number: string | null
          line_from: string | null
          line_governorate: string | null
          line_to: string | null
          microbus_plate_image_path: string | null
          phone: string
          photo_url: string | null
          status: string
          user_id: string | null
          verification_review_note: string | null
          verification_reviewed_at: string | null
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          bus_number?: string | null
          created_at?: string
          driver_license_image_path?: string | null
          full_name: string
          id?: string
          license_number?: string | null
          line_from?: string | null
          line_governorate?: string | null
          line_to?: string | null
          microbus_plate_image_path?: string | null
          phone: string
          photo_url?: string | null
          status?: string
          user_id?: string | null
          verification_review_note?: string | null
          verification_reviewed_at?: string | null
          verification_status?: string
        }
        Update: {
          bus_number?: string | null
          created_at?: string
          driver_license_image_path?: string | null
          full_name?: string
          id?: string
          license_number?: string | null
          line_from?: string | null
          line_governorate?: string | null
          line_to?: string | null
          microbus_plate_image_path?: string | null
          phone?: string
          photo_url?: string | null
          status?: string
          user_id?: string | null
          verification_review_note?: string | null
          verification_reviewed_at?: string | null
          verification_status?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          booking_id: string | null
          created_at: string
          id: string
          read: boolean
          ride_id: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          read?: boolean
          ride_id?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          body?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          read?: boolean
          ride_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      passenger_verifications: {
        Row: {
          created_at: string
          identity_image_path: string
          national_id: string
          user_id: string
          verification_review_note: string | null
          verification_reviewed_at: string | null
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          identity_image_path: string
          national_id: string
          user_id: string
          verification_review_note?: string | null
          verification_reviewed_at?: string | null
          verification_status?: string
        }
        Update: {
          created_at?: string
          identity_image_path?: string
          national_id?: string
          user_id?: string
          verification_review_note?: string | null
          verification_reviewed_at?: string | null
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "passenger_verifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id: string
          phone?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
        }
        Relationships: []
      }
      rides: {
        Row: {
          active: boolean
          arrival_time: string
          created_at: string
          departure_time: string
          driver_id: string | null
          duration_min: number
          from_location: string
          id: string
          price: number
          to_location: string
          total_seats: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          arrival_time: string
          created_at?: string
          departure_time: string
          driver_id?: string | null
          duration_min: number
          from_location: string
          id?: string
          price: number
          to_location: string
          total_seats?: number
        }
        Update: {
          active?: boolean
          arrival_time?: string
          created_at?: string
          departure_time?: string
          driver_id?: string | null
          duration_min?: number
          from_location?: string
          id?: string
          price?: number
          to_location?: string
          total_seats?: number
        }
        Relationships: [
          {
            foreignKeyName: "rides_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "driver" | "passenger"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "driver", "passenger"],
    },
  },
} as const
