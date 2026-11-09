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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      businesses: {
        Row: {
          address: string | null
          category_slug: string
          cover: string | null
          created_at: string
          description: string | null
          district_slug: string
          email: string | null
          founding_partner_category: string | null
          gallery: string[] | null
          google_maps_url: string | null
          google_review_link: string | null
          hours: Json | null
          id: string
          is_featured: boolean
          is_founding_member: boolean
          locality_slug: string
          logo: string | null
          name: string
          owner_id: string | null
          phone: string | null
          products: string[] | null
          promo_offer: string | null
          rating: number | null
          review_count: number
          services: string[] | null
          slug: string
          social: Json | null
          status: string
          updated_at: string
          website: string | null
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          category_slug: string
          cover?: string | null
          created_at?: string
          description?: string | null
          district_slug: string
          email?: string | null
          founding_partner_category?: string | null
          gallery?: string[] | null
          google_maps_url?: string | null
          google_review_link?: string | null
          hours?: Json | null
          id?: string
          is_featured?: boolean
          is_founding_member?: boolean
          locality_slug: string
          logo?: string | null
          name: string
          owner_id?: string | null
          phone?: string | null
          products?: string[] | null
          promo_offer?: string | null
          rating?: number | null
          review_count?: number
          services?: string[] | null
          slug: string
          social?: Json | null
          status?: string
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          category_slug?: string
          cover?: string | null
          created_at?: string
          description?: string | null
          district_slug?: string
          email?: string | null
          founding_partner_category?: string | null
          gallery?: string[] | null
          google_maps_url?: string | null
          google_review_link?: string | null
          hours?: Json | null
          id?: string
          is_featured?: boolean
          is_founding_member?: boolean
          locality_slug?: string
          logo?: string | null
          name?: string
          owner_id?: string | null
          phone?: string | null
          products?: string[] | null
          promo_offer?: string | null
          rating?: number | null
          review_count?: number
          services?: string[] | null
          slug?: string
          social?: Json | null
          status?: string
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          intro: string | null
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          intro?: string | null
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          intro?: string | null
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      memberships: {
        Row: {
          billing_cycle: string | null
          business_id: string
          created_at: string
          expires_at: string | null
          id: string
          is_founding: boolean
          plan: string
          started_at: string | null
          status: string
        }
        Insert: {
          billing_cycle?: string | null
          business_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_founding?: boolean
          plan: string
          started_at?: string | null
          status?: string
        }
        Update: {
          billing_cycle?: string | null
          business_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_founding?: boolean
          plan?: string
          started_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_rs: number
          business_id: string | null
          created_at: string
          id: string
          paid_at: string | null
          product_ref: Json | null
          product_type: string
          provider: string | null
          provider_order_id: string | null
          status: string
          user_id: string | null
        }
        Insert: {
          amount_rs: number
          business_id?: string | null
          created_at?: string
          id?: string
          paid_at?: string | null
          product_ref?: Json | null
          product_type: string
          provider?: string | null
          provider_order_id?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          amount_rs?: number
          business_id?: string | null
          created_at?: string
          id?: string
          paid_at?: string | null
          product_ref?: Json | null
          product_type?: string
          provider?: string | null
          provider_order_id?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active_mode: string
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          role: string
        }
        Insert: {
          active_mode?: string
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          role?: string
        }
        Update: {
          active_mode?: string
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          role?: string
        }
        Relationships: []
      }
      settings: {
        Row: {
          ad_spot_rs: number
          audit_rs: number
          basic_annual_rs: number
          basic_monthly_rs: number
          category_spot_rs: number
          featured_business_rs: number
          founding_spots: number
          id: number
          launch_rs: number
          plan_features: Json
          premium_annual_rs: number
          premium_monthly_rs: number
          pro_annual_rs: number
          pro_monthly_rs: number
          sale_listing_rs: number
          site_1page_rs: number
          site_1page_setup_rs: number
          site_5page_rs: number
          site_5page_setup_rs: number
          updated_at: string
        }
        Insert: {
          ad_spot_rs?: number
          audit_rs?: number
          basic_annual_rs?: number
          basic_monthly_rs?: number
          category_spot_rs?: number
          featured_business_rs?: number
          founding_spots?: number
          id?: number
          launch_rs?: number
          plan_features?: Json
          premium_annual_rs?: number
          premium_monthly_rs?: number
          pro_annual_rs?: number
          pro_monthly_rs?: number
          sale_listing_rs?: number
          site_1page_rs?: number
          site_1page_setup_rs?: number
          site_5page_rs?: number
          site_5page_setup_rs?: number
          updated_at?: string
        }
        Update: {
          ad_spot_rs?: number
          audit_rs?: number
          basic_annual_rs?: number
          basic_monthly_rs?: number
          category_spot_rs?: number
          featured_business_rs?: number
          founding_spots?: number
          id?: number
          launch_rs?: number
          plan_features?: Json
          premium_annual_rs?: number
          premium_monthly_rs?: number
          pro_annual_rs?: number
          pro_monthly_rs?: number
          sale_listing_rs?: number
          site_1page_rs?: number
          site_1page_setup_rs?: number
          site_5page_rs?: number
          site_5page_setup_rs?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      app_role: "customer" | "business" | "superadmin" | "moderator"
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
      app_role: ["customer", "business", "superadmin", "moderator"],
    },
  },
} as const
