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
      account_credits: {
        Row: {
          amount_rs: number
          created_at: string
          expires_at: string | null
          id: string
          note: string | null
          referral_payout_id: string | null
          source: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_rs?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          note?: string | null
          referral_payout_id?: string | null
          source?: string | null
          user_id: string
        }
        Update: {
          amount_rs?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          note?: string | null
          referral_payout_id?: string | null
          source?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_credits_referral_payout_id_fkey"
            columns: ["referral_payout_id"]
            isOneToOne: false
            referencedRelation: "referral_payouts"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_bookings: {
        Row: {
          business_id: string | null
          category_slug: string | null
          created_at: string
          creative: Json | null
          expires_at: string | null
          id: string
          payment_id: string | null
          position: string | null
          product_slug: string
          slot_index: number | null
          starts_at: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          category_slug?: string | null
          created_at?: string
          creative?: Json | null
          expires_at?: string | null
          id?: string
          payment_id?: string | null
          position?: string | null
          product_slug: string
          slot_index?: number | null
          starts_at?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          business_id?: string | null
          category_slug?: string | null
          created_at?: string
          creative?: Json | null
          expires_at?: string | null
          id?: string
          payment_id?: string | null
          position?: string | null
          product_slug?: string
          slot_index?: number | null
          starts_at?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_bookings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_bookings_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_products: {
        Row: {
          billing: string
          created_at: string
          id: string
          kind: string
          name: string
          price_rs: number
          slots_total: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          billing: string
          created_at?: string
          id?: string
          kind: string
          name: string
          price_rs: number
          slots_total?: number
          slug: string
        }
        Update: {
          billing?: string
          created_at?: string
          id?: string
          kind?: string
          name?: string
          price_rs?: number
          slots_total?: number
          slug?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json | null
          id: string
          target_id: string | null
          target_type: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      barter_deals: {
        Row: {
          agreed_value_rs: number | null
          applicant_name: string
          business_name: string
          created_at: string | null
          email: string
          estimated_value_rs: number
          frequency: string
          id: string
          notes: string | null
          offer_desc: string
          phone: string
          requested_perks: string
          status: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agreed_value_rs?: number | null
          applicant_name: string
          business_name: string
          created_at?: string | null
          email: string
          estimated_value_rs?: number
          frequency?: string
          id?: string
          notes?: string | null
          offer_desc: string
          phone: string
          requested_perks: string
          status?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          agreed_value_rs?: number | null
          applicant_name?: string
          business_name?: string
          created_at?: string | null
          email?: string
          estimated_value_rs?: number
          frequency?: string
          id?: string
          notes?: string | null
          offer_desc?: string
          phone?: string
          requested_perks?: string
          status?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      barter_deliveries: {
        Row: {
          confirmed_at: string | null
          created_at: string | null
          credit_rs: number
          deal_id: string
          id: string
          notes: string | null
          period_label: string
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string | null
          created_at?: string | null
          credit_rs: number
          deal_id: string
          id?: string
          notes?: string | null
          period_label: string
        }
        Update: {
          confirmed_at?: string | null
          created_at?: string | null
          credit_rs?: number
          deal_id?: string
          id?: string
          notes?: string | null
          period_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "barter_deliveries_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "barter_deals"
            referencedColumns: ["id"]
          },
        ]
      }
      bfcm_claims: {
        Row: {
          business_name: string
          created_at: string
          email: string
          id: string
          ip: string | null
          referral_code: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          business_name: string
          created_at?: string
          email: string
          id?: string
          ip?: string | null
          referral_code?: string | null
          whatsapp?: string | null
        }
        Update: {
          business_name?: string
          created_at?: string
          email?: string
          id?: string
          ip?: string | null
          referral_code?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      blocked_business_keys: {
        Row: {
          created_at: string
          id: string
          name_key: string | null
          phone_key: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name_key?: string | null
          phone_key?: string | null
          reason?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name_key?: string | null
          phone_key?: string | null
          reason?: string | null
        }
        Relationships: []
      }
      business_claims: {
        Row: {
          brn: string | null
          business_id: string
          called_at: string | null
          called_notes: string | null
          called_owner: boolean
          created_at: string
          doc_url: string | null
          id: string
          notes: string | null
          phone_to_call: string | null
          reject_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brn?: string | null
          business_id: string
          called_at?: string | null
          called_notes?: string | null
          called_owner?: boolean
          created_at?: string
          doc_url?: string | null
          id?: string
          notes?: string | null
          phone_to_call?: string | null
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          brn?: string | null
          business_id?: string
          called_at?: string | null
          called_notes?: string | null
          called_owner?: boolean
          created_at?: string
          doc_url?: string | null
          id?: string
          notes?: string | null
          phone_to_call?: string | null
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_claims_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_members: {
        Row: {
          business_id: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          role?: string
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_sales: {
        Row: {
          annual_profit_rs: number | null
          annual_revenue_rs: number | null
          asking_price_rs: number
          business_id: string | null
          contact_email: string | null
          contact_whatsapp: string | null
          created_at: string
          description: string | null
          district_slug: string
          id: string
          industry: string
          is_confidential: boolean
          locality_slug: string | null
          payment_id: string | null
          photos: string[]
          reason_for_selling: string | null
          seller_id: string
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          annual_profit_rs?: number | null
          annual_revenue_rs?: number | null
          asking_price_rs: number
          business_id?: string | null
          contact_email?: string | null
          contact_whatsapp?: string | null
          created_at?: string
          description?: string | null
          district_slug: string
          id?: string
          industry: string
          is_confidential?: boolean
          locality_slug?: string | null
          payment_id?: string | null
          photos?: string[]
          reason_for_selling?: string | null
          seller_id: string
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          annual_profit_rs?: number | null
          annual_revenue_rs?: number | null
          asking_price_rs?: number
          business_id?: string | null
          contact_email?: string | null
          contact_whatsapp?: string | null
          created_at?: string
          description?: string | null
          district_slug?: string
          id?: string
          industry?: string
          is_confidential?: boolean
          locality_slug?: string | null
          payment_id?: string | null
          photos?: string[]
          reason_for_selling?: string | null
          seller_id?: string
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_sales_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          added_by_user_id: string | null
          added_via: string | null
          address: string | null
          brn: string | null
          category_slug: string
          claim_doc_url: string | null
          claim_phone: string | null
          claim_status: string | null
          cover: string | null
          created_at: string
          description: string | null
          district_slug: string
          email: string | null
          extra_hardware_count: number
          founding_partner_category: string | null
          gallery: string[] | null
          google_maps_url: string | null
          google_review_link: string | null
          hardware_choice: string | null
          hours: Json | null
          id: string
          is_claimed: boolean
          is_featured: boolean
          is_founding_member: boolean
          locality_slug: string
          locked_billing_cycle: string | null
          locked_price_rs: number | null
          logo: string | null
          name: string
          name_key: string | null
          owner_email: string | null
          owner_id: string | null
          owner_name: string | null
          owner_phone: string | null
          phone: string | null
          phone_key: string | null
          products: string[] | null
          promo_offer: string | null
          rating: number | null
          referred_by_code: string | null
          removal_hidden: boolean | null
          review_count: number
          services: string[] | null
          slug: string
          social: Json | null
          stand_code: string | null
          status: string
          updated_at: string
          website: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          added_by_user_id?: string | null
          added_via?: string | null
          address?: string | null
          brn?: string | null
          category_slug: string
          claim_doc_url?: string | null
          claim_phone?: string | null
          claim_status?: string | null
          cover?: string | null
          created_at?: string
          description?: string | null
          district_slug: string
          email?: string | null
          extra_hardware_count?: number
          founding_partner_category?: string | null
          gallery?: string[] | null
          google_maps_url?: string | null
          google_review_link?: string | null
          hardware_choice?: string | null
          hours?: Json | null
          id?: string
          is_claimed?: boolean
          is_featured?: boolean
          is_founding_member?: boolean
          locality_slug: string
          locked_billing_cycle?: string | null
          locked_price_rs?: number | null
          logo?: string | null
          name: string
          name_key?: string | null
          owner_email?: string | null
          owner_id?: string | null
          owner_name?: string | null
          owner_phone?: string | null
          phone?: string | null
          phone_key?: string | null
          products?: string[] | null
          promo_offer?: string | null
          rating?: number | null
          referred_by_code?: string | null
          removal_hidden?: boolean | null
          review_count?: number
          services?: string[] | null
          slug: string
          social?: Json | null
          stand_code?: string | null
          status?: string
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          added_by_user_id?: string | null
          added_via?: string | null
          address?: string | null
          brn?: string | null
          category_slug?: string
          claim_doc_url?: string | null
          claim_phone?: string | null
          claim_status?: string | null
          cover?: string | null
          created_at?: string
          description?: string | null
          district_slug?: string
          email?: string | null
          extra_hardware_count?: number
          founding_partner_category?: string | null
          gallery?: string[] | null
          google_maps_url?: string | null
          google_review_link?: string | null
          hardware_choice?: string | null
          hours?: Json | null
          id?: string
          is_claimed?: boolean
          is_featured?: boolean
          is_founding_member?: boolean
          locality_slug?: string
          locked_billing_cycle?: string | null
          locked_price_rs?: number | null
          logo?: string | null
          name?: string
          name_key?: string | null
          owner_email?: string | null
          owner_id?: string | null
          owner_name?: string | null
          owner_phone?: string | null
          phone?: string | null
          phone_key?: string | null
          products?: string[] | null
          promo_offer?: string | null
          rating?: number | null
          referred_by_code?: string | null
          removal_hidden?: boolean | null
          review_count?: number
          services?: string[] | null
          slug?: string
          social?: Json | null
          stand_code?: string | null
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
        ComputedFields: never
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
      community_submissions: {
        Row: {
          address: string | null
          business_id: string | null
          business_name: string
          category_slug: string | null
          created_at: string
          district_slug: string | null
          id: string
          invite_sent_at: string | null
          invite_token: string | null
          is_trusted: boolean | null
          locality_slug: string | null
          owner_email: string | null
          owner_name: string | null
          owner_phone: string | null
          phone: string | null
          photo_url: string | null
          reject_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          subcategory: string | null
          user_id: string
          website: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          business_id?: string | null
          business_name: string
          category_slug?: string | null
          created_at?: string
          district_slug?: string | null
          id?: string
          invite_sent_at?: string | null
          invite_token?: string | null
          is_trusted?: boolean | null
          locality_slug?: string | null
          owner_email?: string | null
          owner_name?: string | null
          owner_phone?: string | null
          phone?: string | null
          photo_url?: string | null
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subcategory?: string | null
          user_id: string
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          business_id?: string | null
          business_name?: string
          category_slug?: string | null
          created_at?: string
          district_slug?: string | null
          id?: string
          invite_sent_at?: string | null
          invite_token?: string | null
          is_trusted?: boolean | null
          locality_slug?: string | null
          owner_email?: string | null
          owner_name?: string | null
          owner_phone?: string | null
          phone?: string | null
          photo_url?: string | null
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subcategory?: string | null
          user_id?: string
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_submissions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string | null
          first_name: string | null
          id: string
          last_name: string | null
          message: string
          notes: string | null
          phone: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          message: string
          notes?: string | null
          phone?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          message?: string
          notes?: string | null
          phone?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      creator_challenges: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          month: string
          prize_rs: number
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          month: string
          prize_rs?: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          month?: string
          prize_rs?: number
          title?: string
        }
        Relationships: []
      }
      creator_profiles: {
        Row: {
          accepted_terms: boolean
          approved_count: number
          archived: boolean
          avg_quality: number
          created_at: string
          date_of_birth: string
          display_name: string
          district_slug: string | null
          follower_counts: NonNullable<Json>
          follower_proof: Json | null
          id: string
          is_banned: boolean
          is_paused: boolean
          is_verified: boolean
          languages: string[]
          level: string
          niche: string
          phone: string | null
          portfolio_links: string[]
          social_handles: NonNullable<Json>
          strikes: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_terms?: boolean
          approved_count?: number
          archived?: boolean
          avg_quality?: number
          created_at?: string
          date_of_birth: string
          display_name: string
          district_slug?: string | null
          follower_counts?: NonNullable<Json>
          follower_proof?: Json | null
          id?: string
          is_banned?: boolean
          is_paused?: boolean
          is_verified?: boolean
          languages?: string[]
          level?: string
          niche: string
          phone?: string | null
          portfolio_links?: string[]
          social_handles?: NonNullable<Json>
          strikes?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          accepted_terms?: boolean
          approved_count?: number
          archived?: boolean
          avg_quality?: number
          created_at?: string
          date_of_birth?: string
          display_name?: string
          district_slug?: string | null
          follower_counts?: NonNullable<Json>
          follower_proof?: Json | null
          id?: string
          is_banned?: boolean
          is_paused?: boolean
          is_verified?: boolean
          languages?: string[]
          level?: string
          niche?: string
          phone?: string | null
          portfolio_links?: string[]
          social_handles?: NonNullable<Json>
          strikes?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      creator_strikes: {
        Row: {
          archived: boolean
          created_at: string
          creator_id: string
          id: string
          reason: string
          task_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          created_at?: string
          creator_id: string
          id?: string
          reason: string
          task_id?: string | null
        }
        Update: {
          archived?: boolean
          created_at?: string
          creator_id?: string
          id?: string
          reason?: string
          task_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creator_strikes_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_strikes_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "creator_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_submissions: {
        Row: {
          archived: boolean
          changes_round: number
          claim_id: string
          creator_id: string
          disclosure_confirmed: boolean
          file_hash: string | null
          file_path: string | null
          id: string
          post_url: string | null
          quality_score: number | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          rights_confirmed: boolean
          screenshot_path: string | null
          status: string
          submitted_at: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          changes_round?: number
          claim_id: string
          creator_id: string
          disclosure_confirmed?: boolean
          file_hash?: string | null
          file_path?: string | null
          id?: string
          post_url?: string | null
          quality_score?: number | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          rights_confirmed?: boolean
          screenshot_path?: string | null
          status?: string
          submitted_at?: string
          task_id: string
        }
        Update: {
          archived?: boolean
          changes_round?: number
          claim_id?: string
          creator_id?: string
          disclosure_confirmed?: boolean
          file_hash?: string | null
          file_path?: string | null
          id?: string
          post_url?: string | null
          quality_score?: number | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          rights_confirmed?: boolean
          screenshot_path?: string | null
          status?: string
          submitted_at?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_submissions_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "creator_task_claims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_submissions_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_submissions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "creator_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_task_claims: {
        Row: {
          archived: boolean
          created_at: string
          creator_id: string
          deadline: string | null
          id: string
          kind: string
          pitch: string | null
          status: string
          task_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          created_at?: string
          creator_id: string
          deadline?: string | null
          id?: string
          kind?: string
          pitch?: string | null
          status?: string
          task_id: string
          updated_at?: string
        }
        Update: {
          archived?: boolean
          created_at?: string
          creator_id?: string
          deadline?: string | null
          id?: string
          kind?: string
          pitch?: string | null
          status?: string
          task_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_task_claims_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_task_claims_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "creator_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_tasks: {
        Row: {
          archived: boolean
          bonus_rules: Json | null
          brief: string
          brief_approved: boolean
          created_at: string
          deadline: string
          funded_by_business_id: string | null
          id: string
          is_open: boolean
          is_pick: boolean
          min_followers: number
          min_level: string
          niche: string | null
          platform: string
          reward_rs: number
          slots_taken: number
          slots_total: number
          task_type: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          bonus_rules?: Json | null
          brief: string
          brief_approved?: boolean
          created_at?: string
          deadline: string
          funded_by_business_id?: string | null
          id?: string
          is_open?: boolean
          is_pick?: boolean
          min_followers?: number
          min_level?: string
          niche?: string | null
          platform: string
          reward_rs?: number
          slots_taken?: number
          slots_total?: number
          task_type: string
          title: string
          updated_at?: string
        }
        Update: {
          archived?: boolean
          bonus_rules?: Json | null
          brief?: string
          brief_approved?: boolean
          created_at?: string
          deadline?: string
          funded_by_business_id?: string | null
          id?: string
          is_open?: boolean
          is_pick?: boolean
          min_followers?: number
          min_level?: string
          niche?: string | null
          platform?: string
          reward_rs?: number
          slots_taken?: number
          slots_total?: number
          task_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_tasks_funded_by_business_id_fkey"
            columns: ["funded_by_business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      credits: {
        Row: {
          amount: number
          business_id: string
          created_at: string
          id: string
          kind: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          business_id: string
          created_at?: string
          id?: string
          kind: string
          reason?: string | null
        }
        Update: {
          amount?: number
          business_id?: string
          created_at?: string
          id?: string
          kind?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "credits_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      districts: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      feedback_comments: {
        Row: {
          archived: boolean
          author_name: string | null
          body: string
          created_at: string
          feedback_item_id: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          author_name?: string | null
          body: string
          created_at?: string
          feedback_item_id: string
          id?: string
          user_id?: string | null
        }
        Update: {
          archived?: boolean
          author_name?: string | null
          body?: string
          created_at?: string
          feedback_item_id?: string
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedback_comments_feedback_item_id_fkey"
            columns: ["feedback_item_id"]
            isOneToOne: false
            referencedRelation: "feedback_items"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_items: {
        Row: {
          archived: boolean
          author_name: string | null
          body: string | null
          business_id: string
          created_at: string
          email: string | null
          id: string
          page_url: string | null
          screenshot_url: string | null
          status: string
          submitter_ip: unknown
          target_date: string | null
          title: string
          type: string
          updated_at: string
          user_id: string | null
          vote_count: number
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          author_name?: string | null
          body?: string | null
          business_id: string
          created_at?: string
          email?: string | null
          id?: string
          page_url?: string | null
          screenshot_url?: string | null
          status?: string
          submitter_ip?: unknown
          target_date?: string | null
          title: string
          type: string
          updated_at?: string
          user_id?: string | null
          vote_count?: number
        }
        Update: {
          archived?: boolean
          author_name?: string | null
          body?: string | null
          business_id?: string
          created_at?: string
          email?: string | null
          id?: string
          page_url?: string | null
          screenshot_url?: string | null
          status?: string
          submitter_ip?: unknown
          target_date?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string | null
          vote_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "feedback_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_votes: {
        Row: {
          created_at: string
          feedback_item_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feedback_item_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          feedback_item_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_votes_feedback_item_id_fkey"
            columns: ["feedback_item_id"]
            isOneToOne: false
            referencedRelation: "feedback_items"
            referencedColumns: ["id"]
          },
        ]
      }
      form_submissions: {
        Row: {
          business_id: string | null
          created_at: string
          data: NonNullable<Json>
          form_type: string
          handled_at: string | null
          handled_by: string | null
          id: string
          reject_reason: string | null
          status: string
          submitter_ip: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          form_type: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          reject_reason?: string | null
          status?: string
          submitter_ip?: string | null
          user_id?: string | null
        }
        Update: {
          business_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          form_type?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          reject_reason?: string | null
          status?: string
          submitter_ip?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "form_submissions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      job_applications: {
        Row: {
          created_at: string
          cv_path: string
          id: string
          job_id: string
          note: string | null
          status: string
          updated_at: string
          user_id: string
          whatsapp_number: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cv_path: string
          id?: string
          job_id: string
          note?: string | null
          status?: string
          updated_at?: string
          user_id: string
          whatsapp_number?: string | null
        }
        Update: {
          created_at?: string
          cv_path?: string
          id?: string
          job_id?: string
          note?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          whatsapp_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          business_id: string
          category_slug: string
          contact_email: string | null
          contact_whatsapp: string | null
          created_at: string
          description: string
          district_slug: string
          featured_until: string | null
          id: string
          job_type: string
          salary_max_rs: number | null
          salary_min_rs: number | null
          salary_visible: boolean
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          category_slug: string
          contact_email?: string | null
          contact_whatsapp?: string | null
          created_at?: string
          description: string
          district_slug: string
          featured_until?: string | null
          id?: string
          job_type?: string
          salary_max_rs?: number | null
          salary_min_rs?: number | null
          salary_visible?: boolean
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          category_slug?: string
          contact_email?: string | null
          contact_whatsapp?: string | null
          created_at?: string
          description?: string
          district_slug?: string
          featured_until?: string | null
          id?: string
          job_type?: string
          salary_max_rs?: number | null
          salary_min_rs?: number | null
          salary_visible?: boolean
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      launch_comments: {
        Row: {
          author_name: string
          body: string
          created_at: string
          id: string
          launch_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          body: string
          created_at?: string
          id?: string
          launch_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          launch_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "launch_comments_launch_id_fkey"
            columns: ["launch_id"]
            isOneToOne: false
            referencedRelation: "launches"
            referencedColumns: ["id"]
          },
        ]
      }
      launches: {
        Row: {
          business_id: string | null
          contact_email: string | null
          contact_whatsapp: string | null
          created_at: string
          description: string
          id: string
          images: string[]
          launch_date: string
          logo: string | null
          maker_user_id: string
          name: string
          payment_id: string | null
          slug: string
          status: string
          tagline: string
          updated_at: string
          upvote_count: number
          url: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          contact_email?: string | null
          contact_whatsapp?: string | null
          created_at?: string
          description: string
          id?: string
          images?: string[]
          launch_date: string
          logo?: string | null
          maker_user_id: string
          name: string
          payment_id?: string | null
          slug: string
          status?: string
          tagline: string
          updated_at?: string
          upvote_count?: number
          url?: string | null
        }
        Update: {
          business_id?: string | null
          contact_email?: string | null
          contact_whatsapp?: string | null
          created_at?: string
          description?: string
          id?: string
          images?: string[]
          launch_date?: string
          logo?: string | null
          maker_user_id?: string
          name?: string
          payment_id?: string | null
          slug?: string
          status?: string
          tagline?: string
          updated_at?: string
          upvote_count?: number
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "launches_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      localities: {
        Row: {
          created_at: string
          district_slug: string
          id: string
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          district_slug: string
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          district_slug?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "localities_district_slug_fkey"
            columns: ["district_slug"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["slug"]
          },
        ]
      }
      memberships: {
        Row: {
          amount_rs: number | null
          billing_cycle: string | null
          business_id: string
          created_at: string
          expires_at: string | null
          id: string
          is_founding: boolean
          locked_billing_cycle: string | null
          locked_price_rs: number | null
          plan: string
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_rs?: number | null
          billing_cycle?: string | null
          business_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_founding?: boolean
          locked_billing_cycle?: string | null
          locked_price_rs?: number | null
          plan: string
          started_at?: string | null
          status?: string
        }
        Update: {
          amount_rs?: number | null
          billing_cycle?: string | null
          business_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_founding?: boolean
          locked_billing_cycle?: string | null
          locked_price_rs?: number | null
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
      notifications: {
        Row: {
          body: string | null
          created_at: string
          event: string
          id: string
          link: string | null
          read: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          event: string
          id?: string
          link?: string | null
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          event?: string
          id?: string
          link?: string | null
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      partner_applications: {
        Row: {
          business_name: string | null
          category_slug: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          kind: string
          message: string | null
          notes: string | null
          phone: string | null
          status: string
          user_id: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          business_name?: string | null
          category_slug?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          kind?: string
          message?: string | null
          notes?: string | null
          phone?: string | null
          status?: string
          user_id?: string | null
          website?: string | null
        }
        Update: {
          business_name?: string | null
          category_slug?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          kind?: string
          message?: string | null
          notes?: string | null
          phone?: string | null
          status?: string
          user_id?: string | null
          website?: string | null
        }
        Relationships: []
      }
      partner_deliverables: {
        Row: {
          ad_spend_rs: number | null
          business_id: string | null
          community_members: number | null
          community_status: string | null
          created_at: string | null
          id: string
          month_year: string
          notes: string | null
          payment_status: string | null
          posts_count: number | null
          report_sent: boolean | null
          slot_id: string
          updated_at: string | null
          website_status: string | null
        }
        ComputedFields: never
        Insert: {
          ad_spend_rs?: number | null
          business_id?: string | null
          community_members?: number | null
          community_status?: string | null
          created_at?: string | null
          id?: string
          month_year: string
          notes?: string | null
          payment_status?: string | null
          posts_count?: number | null
          report_sent?: boolean | null
          slot_id: string
          updated_at?: string | null
          website_status?: string | null
        }
        Update: {
          ad_spend_rs?: number | null
          business_id?: string | null
          community_members?: number | null
          community_status?: string | null
          created_at?: string | null
          id?: string
          month_year?: string
          notes?: string | null
          payment_status?: string | null
          posts_count?: number | null
          report_sent?: boolean | null
          slot_id?: string
          updated_at?: string | null
          website_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_deliverables_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_deliverables_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "partner_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_slots: {
        Row: {
          business_id: string | null
          category_slug: string
          created_at: string | null
          id: string
          partner_email: string | null
          partner_name: string | null
          partner_phone: string | null
          renews_at: string | null
          since: string | null
          status: string
          subcategory_id: string | null
          subcategory_name: string
          subcategory_slug: string
          updated_at: string | null
          waitlist_count: number | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          category_slug: string
          created_at?: string | null
          id?: string
          partner_email?: string | null
          partner_name?: string | null
          partner_phone?: string | null
          renews_at?: string | null
          since?: string | null
          status?: string
          subcategory_id?: string | null
          subcategory_name: string
          subcategory_slug: string
          updated_at?: string | null
          waitlist_count?: number | null
        }
        Update: {
          business_id?: string | null
          category_slug?: string
          created_at?: string | null
          id?: string
          partner_email?: string | null
          partner_name?: string | null
          partner_phone?: string | null
          renews_at?: string | null
          since?: string | null
          status?: string
          subcategory_id?: string | null
          subcategory_name?: string
          subcategory_slug?: string
          updated_at?: string | null
          waitlist_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_slots_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_slots_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "subcategories"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_rs: number
          business_id: string | null
          created_at: string
          credit_used_rs: number | null
          id: string
          method: string | null
          paid_at: string | null
          product_ref: Json | null
          product_type: string
          provider: string | null
          provider_order_id: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_rs: number
          business_id?: string | null
          created_at?: string
          credit_used_rs?: number | null
          id?: string
          method?: string | null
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
          credit_used_rs?: number | null
          id?: string
          method?: string | null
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
      payout_accounts: {
        Row: {
          account_holder_name: string | null
          account_number: string | null
          bank: string | null
          blocked_until: string | null
          iban: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_holder_name?: string | null
          account_number?: string | null
          bank?: string | null
          blocked_until?: string | null
          iban?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_holder_name?: string | null
          account_number?: string | null
          bank?: string | null
          blocked_until?: string | null
          iban?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      plans: {
        Row: {
          created_at: string
          features: NonNullable<Json>
          id: string
          is_active: boolean
          name: string
          price_yearly: number
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          name: string
          price_yearly?: number
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          name?: string
          price_yearly?: number
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          active_mode: string
          auto_credit_membership: boolean | null
          avatar_url: string | null
          created_at: string
          deletion_requested: boolean
          email_notifications: boolean
          email_prefs: NonNullable<Json>
          full_name: string | null
          id: string
          legacy_plan: boolean
          legacy_plan_name: string | null
          phone: string | null
          role: string
          whatsapp: string | null
          whatsapp_notifications: boolean
        }
        ComputedFields: never
        Insert: {
          active_mode?: string
          auto_credit_membership?: boolean | null
          avatar_url?: string | null
          created_at?: string
          deletion_requested?: boolean
          email_notifications?: boolean
          email_prefs?: NonNullable<Json>
          full_name?: string | null
          id: string
          legacy_plan?: boolean
          legacy_plan_name?: string | null
          phone?: string | null
          role?: string
          whatsapp?: string | null
          whatsapp_notifications?: boolean
        }
        Update: {
          active_mode?: string
          auto_credit_membership?: boolean | null
          avatar_url?: string | null
          created_at?: string
          deletion_requested?: boolean
          email_notifications?: boolean
          email_prefs?: NonNullable<Json>
          full_name?: string | null
          id?: string
          legacy_plan?: boolean
          legacy_plan_name?: string | null
          phone?: string | null
          role?: string
          whatsapp?: string | null
          whatsapp_notifications?: boolean
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          clicks: number | null
          code: string
          created_at: string
          disabled: boolean | null
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          clicks?: number | null
          code: string
          created_at?: string
          disabled?: boolean | null
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          user_id?: string | null
        }
        Update: {
          clicks?: number | null
          code?: string
          created_at?: string
          disabled?: boolean | null
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      referral_earnings: {
        Row: {
          amount_rs: number
          available_at: string | null
          billing_cycle: string | null
          business_id: string | null
          cancel_reason: string | null
          claim_id: string | null
          created_at: string
          id: string
          payment_id: string | null
          payout_id: string | null
          period_label: string | null
          plan: string | null
          referral_id: string | null
          referrer_user_id: string | null
          source: string
          status: string
          task_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_rs?: number
          available_at?: string | null
          billing_cycle?: string | null
          business_id?: string | null
          cancel_reason?: string | null
          claim_id?: string | null
          created_at?: string
          id?: string
          payment_id?: string | null
          payout_id?: string | null
          period_label?: string | null
          plan?: string | null
          referral_id?: string | null
          referrer_user_id?: string | null
          source?: string
          status?: string
          task_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_rs?: number
          available_at?: string | null
          billing_cycle?: string | null
          business_id?: string | null
          cancel_reason?: string | null
          claim_id?: string | null
          created_at?: string
          id?: string
          payment_id?: string | null
          payout_id?: string | null
          period_label?: string | null
          plan?: string | null
          referral_id?: string | null
          referrer_user_id?: string | null
          source?: string
          status?: string
          task_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_earnings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_earnings_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_earnings_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_payouts: {
        Row: {
          amount_rs: number
          bank_reference: string | null
          bank_snapshot: Json | null
          created_at: string
          deductions_rs: number | null
          id: string
          paid_at: string | null
          proof_url: string | null
          referrer_user_id: string
          reject_reason: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_rs?: number
          bank_reference?: string | null
          bank_snapshot?: Json | null
          created_at?: string
          deductions_rs?: number | null
          id?: string
          paid_at?: string | null
          proof_url?: string | null
          referrer_user_id: string
          reject_reason?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_rs?: number
          bank_reference?: string | null
          bank_snapshot?: Json | null
          created_at?: string
          deductions_rs?: number | null
          id?: string
          paid_at?: string | null
          proof_url?: string | null
          referrer_user_id?: string
          reject_reason?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          billing_cycle: string | null
          created_at: string
          end_reason: string | null
          ended_at: string | null
          id: string
          last_payment_at: string | null
          next_renewal_at: string | null
          plan: string | null
          referral_code: string | null
          referred_business_id: string | null
          referred_user_id: string | null
          referrer_user_id: string | null
          status: string
          total_earned_rs: number | null
        }
        ComputedFields: never
        Insert: {
          billing_cycle?: string | null
          created_at?: string
          end_reason?: string | null
          ended_at?: string | null
          id?: string
          last_payment_at?: string | null
          next_renewal_at?: string | null
          plan?: string | null
          referral_code?: string | null
          referred_business_id?: string | null
          referred_user_id?: string | null
          referrer_user_id?: string | null
          status?: string
          total_earned_rs?: number | null
        }
        Update: {
          billing_cycle?: string | null
          created_at?: string
          end_reason?: string | null
          ended_at?: string | null
          id?: string
          last_payment_at?: string | null
          next_renewal_at?: string | null
          plan?: string | null
          referral_code?: string | null
          referred_business_id?: string | null
          referred_user_id?: string | null
          referrer_user_id?: string | null
          status?: string
          total_earned_rs?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referred_business_id_fkey"
            columns: ["referred_business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      removal_requests: {
        Row: {
          business_id: string
          created_at: string
          id: string
          name: string | null
          phone_or_email: string | null
          reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          name?: string | null
          phone_or_email?: string | null
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          name?: string | null
          phone_or_email?: string | null
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "removal_requests_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      review_reports: {
        Row: {
          created_at: string
          id: string
          reason: string | null
          reporter_user_id: string
          review_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason?: string | null
          reporter_user_id: string
          review_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string | null
          reporter_user_id?: string
          review_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_reports_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      review_showcase_items: {
        Row: {
          created_at: string
          id: string
          review_id: string
          showcase_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          review_id: string
          showcase_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          review_id?: string
          showcase_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "review_showcase_items_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_showcase_items_showcase_id_fkey"
            columns: ["showcase_id"]
            isOneToOne: false
            referencedRelation: "review_showcases"
            referencedColumns: ["id"]
          },
        ]
      }
      review_showcases: {
        Row: {
          accent: string | null
          allowed_domains: string[]
          archived: boolean
          auto_count: number
          auto_min_stars: number
          business_id: string
          created_at: string
          id: string
          layout: string
          name: string
          selection_mode: string
          show_replies: boolean
          theme: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent?: string | null
          allowed_domains?: string[]
          archived?: boolean
          auto_count?: number
          auto_min_stars?: number
          business_id: string
          created_at?: string
          id?: string
          layout?: string
          name: string
          selection_mode?: string
          show_replies?: boolean
          theme?: string
          updated_at?: string
        }
        Update: {
          accent?: string | null
          allowed_domains?: string[]
          archived?: boolean
          auto_count?: number
          auto_min_stars?: number
          business_id?: string
          created_at?: string
          id?: string
          layout?: string
          name?: string
          selection_mode?: string
          show_replies?: boolean
          theme?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_showcases_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          author_avatar_url: string | null
          author_name: string
          body: string
          business_id: string
          created_at: string
          id: string
          photos: string[]
          rating: number
          reply: string | null
          reply_at: string | null
          reply_user_id: string | null
          report_count: number
          source: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_avatar_url?: string | null
          author_name: string
          body: string
          business_id: string
          created_at?: string
          id?: string
          photos?: string[]
          rating: number
          reply?: string | null
          reply_at?: string | null
          reply_user_id?: string | null
          report_count?: number
          source?: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          author_avatar_url?: string | null
          author_name?: string
          body?: string
          business_id?: string
          created_at?: string
          id?: string
          photos?: string[]
          rating?: number
          reply?: string | null
          reply_at?: string | null
          reply_user_id?: string | null
          report_count?: number
          source?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_enquiries: {
        Row: {
          approved_at: string | null
          buyer_id: string
          created_at: string
          id: string
          listing_id: string
          message: string
          nda_accepted: boolean
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          buyer_id: string
          created_at?: string
          id?: string
          listing_id: string
          message: string
          nda_accepted?: boolean
          status?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          buyer_id?: string
          created_at?: string
          id?: string
          listing_id?: string
          message?: string
          nda_accepted?: boolean
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_enquiries_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "business_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_saved: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_saved_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "business_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_businesses: {
        Row: {
          business_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_businesses_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      service_orders: {
        Row: {
          business_id: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          details: Json | null
          id: string
          kind: string
          notes: string | null
          payment_id: string | null
          plan_slug: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          kind?: string
          notes?: string | null
          payment_id?: string | null
          plan_slug?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          business_id?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          kind?: string
          notes?: string | null
          payment_id?: string | null
          plan_slug?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_orders_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      service_plans: {
        Row: {
          created_at: string
          id: string
          monthly_rs: number
          name: string
          setup_rs: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          monthly_rs: number
          name: string
          setup_rs: number
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          monthly_rs?: number
          name?: string
          setup_rs?: number
          slug?: string
        }
        Relationships: []
      }
      settings: {
        Row: {
          ad_spot_rs: number
          announcement: string | null
          audit_rs: number
          basic_annual_rs: number
          basic_monthly_rs: number
          blaze_annual_rs: number | null
          blaze_monthly_rs: number | null
          category_spot_rs: number
          community_add_on: boolean | null
          community_daily_limit: number | null
          community_duplicate_rule: string | null
          community_trusted_after: number | null
          contributor_claim_bonus_rs: number | null
          creator_business_autoapprove_days: number
          creator_changes_rounds: number
          creator_credit_bonus_pct: number
          creator_hold_days: number
          creator_level_rules: NonNullable<Json>
          creator_min_payout_rs: number
          creator_review_block_days: number
          creator_strikes_pause: number
          creator_task_fee_pct: number
          creator_task_plans: NonNullable<Json>
          creator_upload_max_mb: number
          credit_expiry_months: number | null
          email_notifications: boolean | null
          email_notifications_enabled: boolean
          email_notifications_token: string | null
          featured_business_rs: number
          founding_spots: number
          id: number
          launch_rs: number
          plan_features: NonNullable<Json>
          premium_annual_rs: number
          premium_monthly_rs: number
          pro_annual_rs: number
          pro_monthly_rs: number
          referral_cookie_days: number | null
          referral_hold_days: number | null
          referral_max_months: number | null
          referral_min_payout_rs: number | null
          referral_overdue_end_days: number | null
          referral_program_on: boolean | null
          referral_reward_blaze_monthly_rs: number | null
          referral_reward_blaze_yearly_rs: number | null
          referral_reward_spark_monthly_rs: number | null
          referral_reward_spark_yearly_rs: number | null
          sale_listing_rs: number
          site_1page_rs: number
          site_1page_setup_rs: number
          site_5page_rs: number
          site_5page_setup_rs: number
          smart_website_yearly_rs: number | null
          spark_annual_rs: number | null
          spark_covers_all_businesses: boolean
          spark_monthly_rs: number | null
          stats_business_threshold: number
          stats_review_threshold: number
          updated_at: string
          whatsapp_channel_broadcast: string | null
          whatsapp_channel_broadcast_at: string | null
          whatsapp_channel_members: number | null
        }
        ComputedFields: never
        Insert: {
          ad_spot_rs?: number
          announcement?: string | null
          audit_rs?: number
          basic_annual_rs?: number
          basic_monthly_rs?: number
          blaze_annual_rs?: number | null
          blaze_monthly_rs?: number | null
          category_spot_rs?: number
          community_add_on?: boolean | null
          community_daily_limit?: number | null
          community_duplicate_rule?: string | null
          community_trusted_after?: number | null
          contributor_claim_bonus_rs?: number | null
          creator_business_autoapprove_days?: number
          creator_changes_rounds?: number
          creator_credit_bonus_pct?: number
          creator_hold_days?: number
          creator_level_rules?: NonNullable<Json>
          creator_min_payout_rs?: number
          creator_review_block_days?: number
          creator_strikes_pause?: number
          creator_task_fee_pct?: number
          creator_task_plans?: NonNullable<Json>
          creator_upload_max_mb?: number
          credit_expiry_months?: number | null
          email_notifications?: boolean | null
          email_notifications_enabled?: boolean
          email_notifications_token?: string | null
          featured_business_rs?: number
          founding_spots?: number
          id?: number
          launch_rs?: number
          plan_features?: NonNullable<Json>
          premium_annual_rs?: number
          premium_monthly_rs?: number
          pro_annual_rs?: number
          pro_monthly_rs?: number
          referral_cookie_days?: number | null
          referral_hold_days?: number | null
          referral_max_months?: number | null
          referral_min_payout_rs?: number | null
          referral_overdue_end_days?: number | null
          referral_program_on?: boolean | null
          referral_reward_blaze_monthly_rs?: number | null
          referral_reward_blaze_yearly_rs?: number | null
          referral_reward_spark_monthly_rs?: number | null
          referral_reward_spark_yearly_rs?: number | null
          sale_listing_rs?: number
          site_1page_rs?: number
          site_1page_setup_rs?: number
          site_5page_rs?: number
          site_5page_setup_rs?: number
          smart_website_yearly_rs?: number | null
          spark_annual_rs?: number | null
          spark_covers_all_businesses?: boolean
          spark_monthly_rs?: number | null
          stats_business_threshold?: number
          stats_review_threshold?: number
          updated_at?: string
          whatsapp_channel_broadcast?: string | null
          whatsapp_channel_broadcast_at?: string | null
          whatsapp_channel_members?: number | null
        }
        Update: {
          ad_spot_rs?: number
          announcement?: string | null
          audit_rs?: number
          basic_annual_rs?: number
          basic_monthly_rs?: number
          blaze_annual_rs?: number | null
          blaze_monthly_rs?: number | null
          category_spot_rs?: number
          community_add_on?: boolean | null
          community_daily_limit?: number | null
          community_duplicate_rule?: string | null
          community_trusted_after?: number | null
          contributor_claim_bonus_rs?: number | null
          creator_business_autoapprove_days?: number
          creator_changes_rounds?: number
          creator_credit_bonus_pct?: number
          creator_hold_days?: number
          creator_level_rules?: NonNullable<Json>
          creator_min_payout_rs?: number
          creator_review_block_days?: number
          creator_strikes_pause?: number
          creator_task_fee_pct?: number
          creator_task_plans?: NonNullable<Json>
          creator_upload_max_mb?: number
          credit_expiry_months?: number | null
          email_notifications?: boolean | null
          email_notifications_enabled?: boolean
          email_notifications_token?: string | null
          featured_business_rs?: number
          founding_spots?: number
          id?: number
          launch_rs?: number
          plan_features?: NonNullable<Json>
          premium_annual_rs?: number
          premium_monthly_rs?: number
          pro_annual_rs?: number
          pro_monthly_rs?: number
          referral_cookie_days?: number | null
          referral_hold_days?: number | null
          referral_max_months?: number | null
          referral_min_payout_rs?: number | null
          referral_overdue_end_days?: number | null
          referral_program_on?: boolean | null
          referral_reward_blaze_monthly_rs?: number | null
          referral_reward_blaze_yearly_rs?: number | null
          referral_reward_spark_monthly_rs?: number | null
          referral_reward_spark_yearly_rs?: number | null
          sale_listing_rs?: number
          site_1page_rs?: number
          site_1page_setup_rs?: number
          site_5page_rs?: number
          site_5page_setup_rs?: number
          smart_website_yearly_rs?: number | null
          spark_annual_rs?: number | null
          spark_covers_all_businesses?: boolean
          spark_monthly_rs?: number | null
          stats_business_threshold?: number
          stats_review_threshold?: number
          updated_at?: string
          whatsapp_channel_broadcast?: string | null
          whatsapp_channel_broadcast_at?: string | null
          whatsapp_channel_members?: number | null
        }
        Relationships: []
      }
      showcase_events: {
        Row: {
          created_at: string
          event_date: string
          id: string
          kind: string
          showcase_id: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_date?: string
          id?: string
          kind: string
          showcase_id: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          event_date?: string
          id?: string
          kind?: string
          showcase_id?: string
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "showcase_events_showcase_id_fkey"
            columns: ["showcase_id"]
            isOneToOne: false
            referencedRelation: "review_showcases"
            referencedColumns: ["id"]
          },
        ]
      }
      subcategories: {
        Row: {
          category_slug: string
          created_at: string | null
          id: string
          is_hidden: boolean | null
          name: string
          slug: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          category_slug: string
          created_at?: string | null
          id?: string
          is_hidden?: boolean | null
          name: string
          slug: string
          sort_order?: number | null
        }
        Update: {
          category_slug?: string
          created_at?: string | null
          id?: string
          is_hidden?: boolean | null
          name?: string
          slug?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          amount_rs: number
          business_id: string | null
          created_at: string
          id: string
          payment_ref: string | null
          plan_slug: string
          renews_at: string | null
          starts_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_rs?: number
          business_id?: string | null
          created_at?: string
          id?: string
          payment_ref?: string | null
          plan_slug: string
          renews_at?: string | null
          starts_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_rs?: number
          business_id?: string | null
          created_at?: string
          id?: string
          payment_ref?: string | null
          plan_slug?: string
          renews_at?: string | null
          starts_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      task_snoozes: {
        Row: {
          dismissed: boolean
          id: string
          snoozed_until: string | null
          task_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          dismissed?: boolean
          id?: string
          snoozed_until?: string | null
          task_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          dismissed?: boolean
          id?: string
          snoozed_until?: string | null
          task_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      task_stats: {
        Row: {
          completed_count: number
          last_total: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_count?: number
          last_total?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_count?: number
          last_total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      upvotes: {
        Row: {
          created_at: string
          id: string
          launch_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          launch_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          launch_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "upvotes_launch_id_fkey"
            columns: ["launch_id"]
            isOneToOne: false
            referencedRelation: "launches"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      widget_settings: {
        Row: {
          accent: string | null
          allowed_domains: string[]
          archived: boolean
          business_id: string
          button_style: string
          created_at: string
          enabled: boolean
          icon: string
          id: string
          label: string
          position: string
          public_key: string
          show_branding: boolean
          tabs: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent?: string | null
          allowed_domains?: string[]
          archived?: boolean
          business_id: string
          button_style?: string
          created_at?: string
          enabled?: boolean
          icon?: string
          id?: string
          label?: string
          position?: string
          public_key: string
          show_branding?: boolean
          tabs?: string[]
          updated_at?: string
        }
        Update: {
          accent?: string | null
          allowed_domains?: string[]
          archived?: boolean
          business_id?: string
          button_style?: string
          created_at?: string
          enabled?: boolean
          icon?: string
          id?: string
          label?: string
          position?: string
          public_key?: string
          show_branding?: boolean
          tabs?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "widget_settings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      widget_submissions: {
        Row: {
          created_at: string
          id: string
          ip: unknown
          kind: string
          public_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip?: unknown
          kind: string
          public_key: string
        }
        Update: {
          created_at?: string
          id?: string
          ip?: unknown
          kind?: string
          public_key?: string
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
