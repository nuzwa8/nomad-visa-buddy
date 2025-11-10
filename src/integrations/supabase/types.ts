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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      application_steps: {
        Row: {
          created_at: string
          external_link: string | null
          id: string
          program_id: string
          step_description: string | null
          step_no: number
          step_title: string
        }
        Insert: {
          created_at?: string
          external_link?: string | null
          id?: string
          program_id: string
          step_description?: string | null
          step_no: number
          step_title: string
        }
        Update: {
          created_at?: string
          external_link?: string | null
          id?: string
          program_id?: string
          step_description?: string | null
          step_no?: number
          step_title?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_steps_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "visa_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      cost_of_living: {
        Row: {
          city: string
          country_id: string
          created_at: string
          groceries_usd: number | null
          healthcare_usd: number | null
          id: string
          internet_usd: number | null
          last_verified_at: string | null
          lifestyle_index_0_100: number | null
          lifestyle_score: number | null
          rent_1br_usd: number | null
          safety_score: number | null
          source_url: string | null
          transport_usd: number | null
          weather_score: number | null
        }
        Insert: {
          city: string
          country_id: string
          created_at?: string
          groceries_usd?: number | null
          healthcare_usd?: number | null
          id?: string
          internet_usd?: number | null
          last_verified_at?: string | null
          lifestyle_index_0_100?: number | null
          lifestyle_score?: number | null
          rent_1br_usd?: number | null
          safety_score?: number | null
          source_url?: string | null
          transport_usd?: number | null
          weather_score?: number | null
        }
        Update: {
          city?: string
          country_id?: string
          created_at?: string
          groceries_usd?: number | null
          healthcare_usd?: number | null
          id?: string
          internet_usd?: number | null
          last_verified_at?: string | null
          lifestyle_index_0_100?: number | null
          lifestyle_score?: number | null
          rent_1br_usd?: number | null
          safety_score?: number | null
          source_url?: string | null
          transport_usd?: number | null
          weather_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cost_of_living_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      countries: {
        Row: {
          created_at: string
          flag: string
          id: string
          iso2: string
          name: string
          primary_city: string | null
          program_status: string | null
          region: string | null
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          flag: string
          id?: string
          iso2: string
          name: string
          primary_city?: string | null
          program_status?: string | null
          region?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          flag?: string
          id?: string
          iso2?: string
          name?: string
          primary_city?: string | null
          program_status?: string | null
          region?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          created_at: string
          description: string | null
          display_order: number | null
          document_name: string
          id: string
          is_required: boolean | null
          program_id: string
          sample_file_link: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          document_name: string
          id?: string
          is_required?: boolean | null
          program_id: string
          sample_file_link?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          document_name?: string
          id?: string
          is_required?: boolean | null
          program_id?: string
          sample_file_link?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "visa_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      eligibility: {
        Row: {
          additional_requirements: string | null
          age_max: number | null
          age_min: number | null
          created_at: string
          education_required: boolean | null
          employment_types_allowed: string[] | null
          id: string
          income_min_amount: string
          income_min_currency: string | null
          insurance: boolean | null
          insurance_required: boolean | null
          locale_notes_for_pk_in_bd: string | null
          medical_required: boolean | null
          police_clearance: boolean | null
          program_id: string
          remote_work_proof: boolean | null
        }
        Insert: {
          additional_requirements?: string | null
          age_max?: number | null
          age_min?: number | null
          created_at?: string
          education_required?: boolean | null
          employment_types_allowed?: string[] | null
          id?: string
          income_min_amount: string
          income_min_currency?: string | null
          insurance?: boolean | null
          insurance_required?: boolean | null
          locale_notes_for_pk_in_bd?: string | null
          medical_required?: boolean | null
          police_clearance?: boolean | null
          program_id: string
          remote_work_proof?: boolean | null
        }
        Update: {
          additional_requirements?: string | null
          age_max?: number | null
          age_min?: number | null
          created_at?: string
          education_required?: boolean | null
          employment_types_allowed?: string[] | null
          id?: string
          income_min_amount?: string
          income_min_currency?: string | null
          insurance?: boolean | null
          insurance_required?: boolean | null
          locale_notes_for_pk_in_bd?: string | null
          medical_required?: boolean | null
          police_clearance?: boolean | null
          program_id?: string
          remote_work_proof?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "eligibility_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "visa_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          display_order: number | null
          id: string
          program_id: string
          question: string
        }
        Insert: {
          answer: string
          created_at?: string
          display_order?: number | null
          id?: string
          program_id: string
          question: string
        }
        Update: {
          answer?: string
          created_at?: string
          display_order?: number | null
          id?: string
          program_id?: string
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "faqs_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "visa_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_rules: {
        Row: {
          country_id: string
          created_at: string
          double_tax_treaties_notes: string | null
          foreign_income_tax: boolean | null
          id: string
          local_tax_notes: string | null
          official_tax_link: string | null
          residency_rules: string | null
          tax_notes: string | null
        }
        Insert: {
          country_id: string
          created_at?: string
          double_tax_treaties_notes?: string | null
          foreign_income_tax?: boolean | null
          id?: string
          local_tax_notes?: string | null
          official_tax_link?: string | null
          residency_rules?: string | null
          tax_notes?: string | null
        }
        Update: {
          country_id?: string
          created_at?: string
          double_tax_treaties_notes?: string | null
          foreign_income_tax?: boolean | null
          id?: string
          local_tax_notes?: string | null
          official_tax_link?: string | null
          residency_rules?: string | null
          tax_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tax_rules_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      updates_log: {
        Row: {
          change_text: string
          created_at: string
          id: string
          related_id: string | null
          related_table: string | null
          updated_by: string | null
        }
        Insert: {
          change_text: string
          created_at?: string
          id?: string
          related_id?: string | null
          related_table?: string | null
          updated_by?: string | null
        }
        Update: {
          change_text?: string
          created_at?: string
          id?: string
          related_id?: string | null
          related_table?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      verification: {
        Row: {
          created_at: string | null
          id: string
          last_verified_at: string | null
          row_id: string
          source_url_primary: string | null
          source_url_secondary: string | null
          status: string
          table_name: string
          verifier_notes: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          last_verified_at?: string | null
          row_id: string
          source_url_primary?: string | null
          source_url_secondary?: string | null
          status?: string
          table_name: string
          verifier_notes?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          last_verified_at?: string | null
          row_id?: string
          source_url_primary?: string | null
          source_url_secondary?: string | null
          status?: string
          table_name?: string
          verifier_notes?: string | null
        }
        Relationships: []
      }
      visa_programs: {
        Row: {
          application_fee: string | null
          application_fee_amount_max: number | null
          application_fee_amount_min: number | null
          application_fee_currency: string | null
          country_id: string
          created_at: string
          dependant_rules: string | null
          duration: string
          duration_months_max: number | null
          duration_months_min: number | null
          family_allowed: boolean | null
          id: string
          notes: string | null
          official_portal_url: string | null
          overview: string | null
          processing_days_max: number | null
          processing_days_min: number | null
          processing_time: string | null
          program_type: string | null
          renewal: boolean | null
          updated_at: string
          visa_name: string
          visa_type: string
        }
        Insert: {
          application_fee?: string | null
          application_fee_amount_max?: number | null
          application_fee_amount_min?: number | null
          application_fee_currency?: string | null
          country_id: string
          created_at?: string
          dependant_rules?: string | null
          duration: string
          duration_months_max?: number | null
          duration_months_min?: number | null
          family_allowed?: boolean | null
          id?: string
          notes?: string | null
          official_portal_url?: string | null
          overview?: string | null
          processing_days_max?: number | null
          processing_days_min?: number | null
          processing_time?: string | null
          program_type?: string | null
          renewal?: boolean | null
          updated_at?: string
          visa_name: string
          visa_type: string
        }
        Update: {
          application_fee?: string | null
          application_fee_amount_max?: number | null
          application_fee_amount_min?: number | null
          application_fee_currency?: string | null
          country_id?: string
          created_at?: string
          dependant_rules?: string | null
          duration?: string
          duration_months_max?: number | null
          duration_months_min?: number | null
          family_allowed?: boolean | null
          id?: string
          notes?: string | null
          official_portal_url?: string | null
          overview?: string | null
          processing_days_max?: number | null
          processing_days_min?: number | null
          processing_time?: string | null
          program_type?: string | null
          renewal?: boolean | null
          updated_at?: string
          visa_name?: string
          visa_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "visa_programs_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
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
      app_role: "admin" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
