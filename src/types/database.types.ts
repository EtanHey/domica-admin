export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      duplicate_reviews: {
        Row: {
          created_at: string | null
          decision: string | null
          id: string
          matched_property_id: string | null
          property_a_id: string | null
          property_b_id: string | null
          rental_data: Json | null
          reviewed_at: string | null
          reviewed_by: string | null
          score: number | null
          score_breakdown: Json | null
          status: string | null
        }
        Insert: {
          created_at?: string | null
          decision?: string | null
          id?: string
          matched_property_id?: string | null
          property_a_id?: string | null
          property_b_id?: string | null
          rental_data?: Json | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          score?: number | null
          score_breakdown?: Json | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          decision?: string | null
          id?: string
          matched_property_id?: string | null
          property_a_id?: string | null
          property_b_id?: string | null
          rental_data?: Json | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          score?: number | null
          score_breakdown?: Json | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "duplicate_reviews_matched_property_id_fkey"
            columns: ["matched_property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duplicate_reviews_property_a_id_fkey"
            columns: ["property_a_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duplicate_reviews_property_b_id_fkey"
            columns: ["property_b_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      landlords: {
        Row: {
          contact_method: string | null
          created_at: string | null
          facebook_profile_id: string | null
          id: string
          member_since: string | null
          name: string
          phone_number: string | null
          profile_image_url: string | null
          response_rate: number | null
          updated_at: string | null
        }
        Insert: {
          contact_method?: string | null
          created_at?: string | null
          facebook_profile_id?: string | null
          id?: string
          member_since?: string | null
          name: string
          phone_number?: string | null
          profile_image_url?: string | null
          response_rate?: number | null
          updated_at?: string | null
        }
        Update: {
          contact_method?: string | null
          created_at?: string | null
          facebook_profile_id?: string | null
          id?: string
          member_since?: string | null
          name?: string
          phone_number?: string | null
          profile_image_url?: string | null
          response_rate?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      madlan_scrape_tracking: {
        Row: {
          created_at: string | null
          id: string
          last_scraped_at: string
          price: number | null
          property_id: string | null
          property_url: string
          scraped_data: Json | null
          source_list_url: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          last_scraped_at?: string
          price?: number | null
          property_id?: string | null
          property_url: string
          scraped_data?: Json | null
          source_list_url?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          last_scraped_at?: string
          price?: number | null
          property_id?: string | null
          property_url?: string
          scraped_data?: Json | null
          source_list_url?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "madlan_scrape_tracking_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      price_history: {
        Row: {
          id: string
          price: number
          price_change_amount: number | null
          property_id: string
          recorded_at: string | null
        }
        Insert: {
          id?: string
          price: number
          price_change_amount?: number | null
          property_id: string
          recorded_at?: string | null
        }
        Update: {
          id?: string
          price?: number
          price_change_amount?: number | null
          property_id?: string
          recorded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "price_history_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          available_date: string | null
          bathrooms: number | null
          bedrooms: number | null
          created_at: string | null
          currency: string | null
          deleted_at: string | null
          description: string | null
          duplicate_score: number | null
          duplicate_status: string | null
          first_seen_at: string | null
          id: string
          is_active: boolean | null
          landlord_id: string | null
          last_seen_at: string | null
          listing_type: string | null
          master_property_id: string | null
          phone_normalized: string | null
          price_per_month: number
          property_type: string | null
          scraped_at: string | null
          source_id: string | null
          source_platform: string | null
          source_url: string | null
          square_meters: number | null
          title: string
          updated_at: string | null
        }
        Insert: {
          available_date?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string | null
          currency?: string | null
          deleted_at?: string | null
          description?: string | null
          duplicate_score?: number | null
          duplicate_status?: string | null
          first_seen_at?: string | null
          id?: string
          is_active?: boolean | null
          landlord_id?: string | null
          last_seen_at?: string | null
          listing_type?: string | null
          master_property_id?: string | null
          phone_normalized?: string | null
          price_per_month: number
          property_type?: string | null
          scraped_at?: string | null
          source_id?: string | null
          source_platform?: string | null
          source_url?: string | null
          square_meters?: number | null
          title: string
          updated_at?: string | null
        }
        Update: {
          available_date?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string | null
          currency?: string | null
          deleted_at?: string | null
          description?: string | null
          duplicate_score?: number | null
          duplicate_status?: string | null
          first_seen_at?: string | null
          id?: string
          is_active?: boolean | null
          landlord_id?: string | null
          last_seen_at?: string | null
          listing_type?: string | null
          master_property_id?: string | null
          phone_normalized?: string | null
          price_per_month?: number
          property_type?: string | null
          scraped_at?: string | null
          source_id?: string | null
          source_platform?: string | null
          source_url?: string | null
          square_meters?: number | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "properties_landlord_id_fkey"
            columns: ["landlord_id"]
            isOneToOne: false
            referencedRelation: "landlords"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_master_property_id_fkey"
            columns: ["master_property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_amenities: {
        Row: {
          ac_unit: boolean | null
          accessible: boolean | null
          air_conditioning: boolean | null
          balcony: number | null
          bars: boolean | null
          bathtub: boolean | null
          created_at: string | null
          elevator: boolean | null
          equipped_kitchen: boolean | null
          garden: number | null
          heating: boolean | null
          id: string
          internet: boolean | null
          laundry: boolean | null
          parking: number | null
          property_id: string
          roof: boolean | null
          safe_room: boolean | null
          secured: boolean | null
          shower: boolean | null
          solar_water_heater: boolean | null
          steel_door: boolean | null
          storage: boolean | null
          updated_at: string | null
          yard: boolean | null
        }
        Insert: {
          ac_unit?: boolean | null
          accessible?: boolean | null
          air_conditioning?: boolean | null
          balcony?: number | null
          bars?: boolean | null
          bathtub?: boolean | null
          created_at?: string | null
          elevator?: boolean | null
          equipped_kitchen?: boolean | null
          garden?: number | null
          heating?: boolean | null
          id?: string
          internet?: boolean | null
          laundry?: boolean | null
          parking?: number | null
          property_id: string
          roof?: boolean | null
          safe_room?: boolean | null
          secured?: boolean | null
          shower?: boolean | null
          solar_water_heater?: boolean | null
          steel_door?: boolean | null
          storage?: boolean | null
          updated_at?: string | null
          yard?: boolean | null
        }
        Update: {
          ac_unit?: boolean | null
          accessible?: boolean | null
          air_conditioning?: boolean | null
          balcony?: number | null
          bars?: boolean | null
          bathtub?: boolean | null
          created_at?: string | null
          elevator?: boolean | null
          equipped_kitchen?: boolean | null
          garden?: number | null
          heating?: boolean | null
          id?: string
          internet?: boolean | null
          laundry?: boolean | null
          parking?: number | null
          property_id?: string
          roof?: boolean | null
          safe_room?: boolean | null
          secured?: boolean | null
          shower?: boolean | null
          solar_water_heater?: boolean | null
          steel_door?: boolean | null
          storage?: boolean | null
          updated_at?: string | null
          yard?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "property_amenities_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: true
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_images: {
        Row: {
          ai_features: Json | null
          average_hash: string | null
          created_at: string | null
          dhash: string | null
          id: string
          image_order: number | null
          image_url: string
          is_primary: boolean | null
          phash: string | null
          property_id: string
        }
        Insert: {
          ai_features?: Json | null
          average_hash?: string | null
          created_at?: string | null
          dhash?: string | null
          id?: string
          image_order?: number | null
          image_url: string
          is_primary?: boolean | null
          phash?: string | null
          property_id: string
        }
        Update: {
          ai_features?: Json | null
          average_hash?: string | null
          created_at?: string | null
          dhash?: string | null
          id?: string
          image_order?: number | null
          image_url?: string
          is_primary?: boolean | null
          phash?: string | null
          property_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_images_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_location: {
        Row: {
          address: string | null
          administrative_area_level_1: string | null
          administrative_area_level_2: string | null
          city: string | null
          country: string | null
          created_at: string | null
          formatted_address: string | null
          id: string
          latitude: number | null
          locality: string | null
          longitude: number | null
          neighborhood: string | null
          place_id: string | null
          place_types: string[] | null
          postal_code: string | null
          property_id: string
          route: string | null
          street_number: string | null
          sublocality: string | null
          updated_at: string | null
          viewport_northeast_lat: number | null
          viewport_northeast_lng: number | null
          viewport_southwest_lat: number | null
          viewport_southwest_lng: number | null
        }
        Insert: {
          address?: string | null
          administrative_area_level_1?: string | null
          administrative_area_level_2?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          formatted_address?: string | null
          id?: string
          latitude?: number | null
          locality?: string | null
          longitude?: number | null
          neighborhood?: string | null
          place_id?: string | null
          place_types?: string[] | null
          postal_code?: string | null
          property_id: string
          route?: string | null
          street_number?: string | null
          sublocality?: string | null
          updated_at?: string | null
          viewport_northeast_lat?: number | null
          viewport_northeast_lng?: number | null
          viewport_southwest_lat?: number | null
          viewport_southwest_lng?: number | null
        }
        Update: {
          address?: string | null
          administrative_area_level_1?: string | null
          administrative_area_level_2?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          formatted_address?: string | null
          id?: string
          latitude?: number | null
          locality?: string | null
          longitude?: number | null
          neighborhood?: string | null
          place_id?: string | null
          place_types?: string[] | null
          postal_code?: string | null
          property_id?: string
          route?: string | null
          street_number?: string | null
          sublocality?: string | null
          updated_at?: string | null
          viewport_northeast_lat?: number | null
          viewport_northeast_lng?: number | null
          viewport_southwest_lat?: number | null
          viewport_southwest_lng?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "property_location_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_merge_history: {
        Row: {
          id: string
          master_property_id: string | null
          merge_reason: string | null
          merged_at: string | null
          merged_fields: Json | null
          merged_property_id: string | null
          previous_values: Json | null
        }
        Insert: {
          id?: string
          master_property_id?: string | null
          merge_reason?: string | null
          merged_at?: string | null
          merged_fields?: Json | null
          merged_property_id?: string | null
          previous_values?: Json | null
        }
        Update: {
          id?: string
          master_property_id?: string | null
          merge_reason?: string | null
          merged_at?: string | null
          merged_fields?: Json | null
          merged_property_id?: string | null
          previous_values?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "property_merge_history_master_property_id_fkey"
            columns: ["master_property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      scrape_metadata: {
        Row: {
          id: string
          property_id: string
          raw_data: Json | null
          scraped_at: string | null
          scraper_version: string | null
          source_id: string | null
          source_name: string | null
          source_type: string | null
          source_url: string | null
        }
        Insert: {
          id?: string
          property_id: string
          raw_data?: Json | null
          scraped_at?: string | null
          scraper_version?: string | null
          source_id?: string | null
          source_name?: string | null
          source_type?: string | null
          source_url?: string | null
        }
        Update: {
          id?: string
          property_id?: string
          raw_data?: Json | null
          scraped_at?: string | null
          scraper_version?: string | null
          source_id?: string | null
          source_name?: string | null
          source_type?: string | null
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scrape_metadata_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never