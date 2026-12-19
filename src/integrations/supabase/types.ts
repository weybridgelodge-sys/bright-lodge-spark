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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      almoner_reports: {
        Row: {
          advice: string
          created_at: string
          created_by: string | null
          finalised_at: string | null
          id: string
          markdown: string
          period_from: string
          period_to: string
          snapshot: NonNullable<Json>
          status: Database["public"]["Enums"]["almoner_report_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advice?: string
          created_at?: string
          created_by?: string | null
          finalised_at?: string | null
          id?: string
          markdown?: string
          period_from: string
          period_to: string
          snapshot?: NonNullable<Json>
          status?: Database["public"]["Enums"]["almoner_report_status"]
          title?: string
          updated_at?: string
        }
        Update: {
          advice?: string
          created_at?: string
          created_by?: string | null
          finalised_at?: string | null
          id?: string
          markdown?: string
          period_from?: string
          period_to?: string
          snapshot?: NonNullable<Json>
          status?: Database["public"]["Enums"]["almoner_report_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      almoner_widow_contacts: {
        Row: {
          contact_date: string
          contact_type: string
          created_at: string
          id: string
          logged_by: string | null
          notes: string | null
          updated_at: string
          welfare_concern: boolean
          widow_id: string
        }
        ComputedFields: never
        Insert: {
          contact_date?: string
          contact_type: string
          created_at?: string
          id?: string
          logged_by?: string | null
          notes?: string | null
          updated_at?: string
          welfare_concern?: boolean
          widow_id: string
        }
        Update: {
          contact_date?: string
          contact_type?: string
          created_at?: string
          id?: string
          logged_by?: string | null
          notes?: string | null
          updated_at?: string
          welfare_concern?: boolean
          widow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "almoner_widow_contacts_widow_id_fkey"
            columns: ["widow_id"]
            isOneToOne: false
            referencedRelation: "almoner_widows"
            referencedColumns: ["id"]
          },
        ]
      }
      almoner_widow_gifts: {
        Row: {
          amount: number | null
          created_at: string
          date_sent: string
          description: string | null
          funding_collection_id: string | null
          funding_source: string
          gift_type: string
          id: string
          lodge_year: number
          logged_by: string | null
          notes: string | null
          updated_at: string
          widow_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          date_sent: string
          description?: string | null
          funding_collection_id?: string | null
          funding_source?: string
          gift_type: string
          id?: string
          lodge_year: number
          logged_by?: string | null
          notes?: string | null
          updated_at?: string
          widow_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          date_sent?: string
          description?: string | null
          funding_collection_id?: string | null
          funding_source?: string
          gift_type?: string
          id?: string
          lodge_year?: number
          logged_by?: string | null
          notes?: string | null
          updated_at?: string
          widow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "almoner_widow_gifts_funding_collection_id_fkey"
            columns: ["funding_collection_id"]
            isOneToOne: false
            referencedRelation: "charity_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "almoner_widow_gifts_widow_id_fkey"
            columns: ["widow_id"]
            isOneToOne: false
            referencedRelation: "almoner_widows"
            referencedColumns: ["id"]
          },
        ]
      }
      almoner_widow_kin: {
        Row: {
          created_at: string
          email: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
          relationship: string
          relationship_other: string | null
          updated_at: string
          widow_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          relationship?: string
          relationship_other?: string | null
          updated_at?: string
          widow_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          relationship?: string
          relationship_other?: string | null
          updated_at?: string
          widow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "almoner_widow_kin_widow_id_fkey"
            columns: ["widow_id"]
            isOneToOne: false
            referencedRelation: "almoner_widows"
            referencedColumns: ["id"]
          },
        ]
      }
      almoner_widows: {
        Row: {
          address: string | null
          care_home_address: string | null
          care_home_contact_hours: string | null
          care_home_name: string | null
          connection_source: string
          contact_interval_days: number
          created_at: string
          created_by: string | null
          deceased_on: string | null
          dob_day: number | null
          dob_month: number | null
          dob_year: number | null
          full_name: string
          home_type: string
          husband_lodge: string | null
          husband_name: string | null
          id: string
          notes: string | null
          phone: string | null
          preferred_address: string | null
          smwa_liaison: string | null
          smwa_reference: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          care_home_address?: string | null
          care_home_contact_hours?: string | null
          care_home_name?: string | null
          connection_source?: string
          contact_interval_days?: number
          created_at?: string
          created_by?: string | null
          deceased_on?: string | null
          dob_day?: number | null
          dob_month?: number | null
          dob_year?: number | null
          full_name: string
          home_type?: string
          husband_lodge?: string | null
          husband_name?: string | null
          id?: string
          notes?: string | null
          phone?: string | null
          preferred_address?: string | null
          smwa_liaison?: string | null
          smwa_reference?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          care_home_address?: string | null
          care_home_contact_hours?: string | null
          care_home_name?: string | null
          connection_source?: string
          contact_interval_days?: number
          created_at?: string
          created_by?: string | null
          deceased_on?: string | null
          dob_day?: number | null
          dob_month?: number | null
          dob_year?: number | null
          full_name?: string
          home_type?: string
          husband_lodge?: string | null
          husband_name?: string | null
          id?: string
          notes?: string | null
          phone?: string | null
          preferred_address?: string | null
          smwa_liaison?: string | null
          smwa_reference?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      backup_log: {
        Row: {
          created_at: string
          deleted_files: string[]
          duration_ms: number | null
          error_message: string | null
          file_name: string | null
          id: string
          row_count: number
          size_bytes: number
          status: string
          table_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_files?: string[]
          duration_ms?: number | null
          error_message?: string | null
          file_name?: string | null
          id?: string
          row_count?: number
          size_bytes?: number
          status: string
          table_count?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_files?: string[]
          duration_ms?: number | null
          error_message?: string | null
          file_name?: string | null
          id?: string
          row_count?: number
          size_bytes?: number
          status?: string
          table_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      bank_statement_match_lines: {
        Row: {
          bank_transaction_id: string
          created_at: string
          created_by: string | null
          entry_id: string
          id: string
          journal_line_id: string
        }
        ComputedFields: never
        Insert: {
          bank_transaction_id: string
          created_at?: string
          created_by?: string | null
          entry_id: string
          id?: string
          journal_line_id: string
        }
        Update: {
          bank_transaction_id?: string
          created_at?: string
          created_by?: string | null
          entry_id?: string
          id?: string
          journal_line_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_statement_match_lines_bank_transaction_id_fkey"
            columns: ["bank_transaction_id"]
            isOneToOne: false
            referencedRelation: "bank_statement_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_statement_match_lines_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_statement_match_lines_journal_line_id_fkey"
            columns: ["journal_line_id"]
            isOneToOne: true
            referencedRelation: "journal_lines"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_statement_transactions: {
        Row: {
          amount_pence: number
          created_at: string
          description: string | null
          id: string
          match_rejected: boolean
          match_type: string | null
          matched_at: string | null
          matched_entry_id: string | null
          matched_journal_line_id: string | null
          parse_order: number
          raw_memo: string | null
          statement_id: string
          transaction_date: string | null
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          created_at?: string
          description?: string | null
          id?: string
          match_rejected?: boolean
          match_type?: string | null
          matched_at?: string | null
          matched_entry_id?: string | null
          matched_journal_line_id?: string | null
          parse_order?: number
          raw_memo?: string | null
          statement_id: string
          transaction_date?: string | null
        }
        Update: {
          amount_pence?: number
          created_at?: string
          description?: string | null
          id?: string
          match_rejected?: boolean
          match_type?: string | null
          matched_at?: string | null
          matched_entry_id?: string | null
          matched_journal_line_id?: string | null
          parse_order?: number
          raw_memo?: string | null
          statement_id?: string
          transaction_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_statement_transactions_statement_id_fkey"
            columns: ["statement_id"]
            isOneToOne: false
            referencedRelation: "bank_statements"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_statements: {
        Row: {
          file_name: string
          file_size: number | null
          id: string
          parse_message: string | null
          parse_status: string
          period_label: string
          storage_path: string
          uploaded_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          file_name: string
          file_size?: number | null
          id?: string
          parse_message?: string | null
          parse_status?: string
          period_label: string
          storage_path: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          file_name?: string
          file_size?: number | null
          id?: string
          parse_message?: string | null
          parse_status?: string
          period_label?: string
          storage_path?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          contact_email: string
          contact_name: string
          contact_phone: string | null
          created_at: string
          currency: string
          details: NonNullable<Json>
          environment: string
          event_key: string
          event_label: string
          fee_pence: number
          id: string
          journal_entry_id: string | null
          line_items: NonNullable<Json>
          meeting_id: string | null
          paid_at: string | null
          payment_status: string
          promoted_at: string | null
          promoted_from_waitlist: boolean
          promotion_notified_at: string | null
          refund_journal_entry_id: string | null
          stripe_balance_transaction_id: string | null
          stripe_fee_pence: number | null
          stripe_net_pence: number | null
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_session_id: string | null
          subtotal_pence: number
          total_pence: number
          unit_id: string
          updated_at: string
          user_id: string | null
          waitlist_refunded_at: string | null
        }
        ComputedFields: never
        Insert: {
          contact_email: string
          contact_name: string
          contact_phone?: string | null
          created_at?: string
          currency?: string
          details?: NonNullable<Json>
          environment?: string
          event_key: string
          event_label: string
          fee_pence?: number
          id?: string
          journal_entry_id?: string | null
          line_items?: NonNullable<Json>
          meeting_id?: string | null
          paid_at?: string | null
          payment_status?: string
          promoted_at?: string | null
          promoted_from_waitlist?: boolean
          promotion_notified_at?: string | null
          refund_journal_entry_id?: string | null
          stripe_balance_transaction_id?: string | null
          stripe_fee_pence?: number | null
          stripe_net_pence?: number | null
          stripe_payment_intent_id?: string | null
          stripe_refund_id?: string | null
          stripe_session_id?: string | null
          subtotal_pence?: number
          total_pence?: number
          unit_id: string
          updated_at?: string
          user_id?: string | null
          waitlist_refunded_at?: string | null
        }
        Update: {
          contact_email?: string
          contact_name?: string
          contact_phone?: string | null
          created_at?: string
          currency?: string
          details?: NonNullable<Json>
          environment?: string
          event_key?: string
          event_label?: string
          fee_pence?: number
          id?: string
          journal_entry_id?: string | null
          line_items?: NonNullable<Json>
          meeting_id?: string | null
          paid_at?: string | null
          payment_status?: string
          promoted_at?: string | null
          promoted_from_waitlist?: boolean
          promotion_notified_at?: string | null
          refund_journal_entry_id?: string | null
          stripe_balance_transaction_id?: string | null
          stripe_fee_pence?: number | null
          stripe_net_pence?: number | null
          stripe_payment_intent_id?: string | null
          stripe_refund_id?: string | null
          stripe_session_id?: string | null
          subtotal_pence?: number
          total_pence?: number
          unit_id?: string
          updated_at?: string
          user_id?: string | null
          waitlist_refunded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "festive_board_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_refund_journal_entry_id_fkey"
            columns: ["refund_journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      candidates: {
        Row: {
          converted_member_id: string | null
          created_at: string
          created_by: string | null
          date_of_enquiry: string | null
          email: string | null
          first_name: string
          id: string
          initiation_scheduled_date: string | null
          last_name: string
          notes: string | null
          phone: string | null
          proposer: string | null
          referral_source:
            | Database["public"]["Enums"]["candidate_referral_source"]
            | null
          seconder: string | null
          stage: Database["public"]["Enums"]["candidate_stage"]
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          converted_member_id?: string | null
          created_at?: string
          created_by?: string | null
          date_of_enquiry?: string | null
          email?: string | null
          first_name: string
          id?: string
          initiation_scheduled_date?: string | null
          last_name: string
          notes?: string | null
          phone?: string | null
          proposer?: string | null
          referral_source?:
            | Database["public"]["Enums"]["candidate_referral_source"]
            | null
          seconder?: string | null
          stage?: Database["public"]["Enums"]["candidate_stage"]
          unit_id: string
          updated_at?: string
        }
        Update: {
          converted_member_id?: string | null
          created_at?: string
          created_by?: string | null
          date_of_enquiry?: string | null
          email?: string | null
          first_name?: string
          id?: string
          initiation_scheduled_date?: string | null
          last_name?: string
          notes?: string | null
          phone?: string | null
          proposer?: string | null
          referral_source?:
            | Database["public"]["Enums"]["candidate_referral_source"]
            | null
          seconder?: string | null
          stage?: Database["public"]["Enums"]["candidate_stage"]
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "candidates_converted_member_id_fkey"
            columns: ["converted_member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "candidates_converted_member_id_fkey"
            columns: ["converted_member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "candidates_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      charity_annual_reports: {
        Row: {
          created_at: string
          finalised_at: string
          finalised_by: string | null
          id: string
          masonic_year: number
          notes: string | null
          payload: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          finalised_at?: string
          finalised_by?: string | null
          id?: string
          masonic_year: number
          notes?: string | null
          payload: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          finalised_at?: string
          finalised_by?: string | null
          id?: string
          masonic_year?: number
          notes?: string | null
          payload?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      charity_collections: {
        Row: {
          banked_by: string | null
          banked_date: string | null
          collection_date: string
          collection_type: Database["public"]["Enums"]["charity_collection_type"]
          costs: number
          created_at: string
          created_by: string | null
          gross_amount: number
          id: string
          journal_entry_id: string | null
          lodge_event_id: string | null
          net_amount: number
          notes: string | null
          stripe_fee: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          banked_by?: string | null
          banked_date?: string | null
          collection_date: string
          collection_type: Database["public"]["Enums"]["charity_collection_type"]
          costs?: number
          created_at?: string
          created_by?: string | null
          gross_amount?: number
          id?: string
          journal_entry_id?: string | null
          lodge_event_id?: string | null
          net_amount?: number
          notes?: string | null
          stripe_fee?: number
          updated_at?: string
        }
        Update: {
          banked_by?: string | null
          banked_date?: string | null
          collection_date?: string
          collection_type?: Database["public"]["Enums"]["charity_collection_type"]
          costs?: number
          created_at?: string
          created_by?: string | null
          gross_amount?: number
          id?: string
          journal_entry_id?: string | null
          lodge_event_id?: string | null
          net_amount?: number
          notes?: string | null
          stripe_fee?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "charity_collections_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charity_collections_lodge_event_id_fkey"
            columns: ["lodge_event_id"]
            isOneToOne: false
            referencedRelation: "lodge_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charity_collections_lodge_event_id_fkey"
            columns: ["lodge_event_id"]
            isOneToOne: false
            referencedRelation: "public_lodge_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      charity_donations: {
        Row: {
          amount: number
          authorised_by: Database["public"]["Enums"]["charity_authorised_by"]
          banked_by: string | null
          banked_date: string | null
          charity_id: string
          confirmation_received: boolean
          created_at: string
          created_by: string | null
          donation_date: string
          from_relief_chest: boolean
          id: string
          is_festival_contribution: boolean
          is_pass_through: boolean
          journal_entry_id: string | null
          match_funding_amount: number
          payment_method: Database["public"]["Enums"]["charity_payment_method"]
          payment_reference: string | null
          purpose: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          authorised_by?: Database["public"]["Enums"]["charity_authorised_by"]
          banked_by?: string | null
          banked_date?: string | null
          charity_id: string
          confirmation_received?: boolean
          created_at?: string
          created_by?: string | null
          donation_date: string
          from_relief_chest?: boolean
          id?: string
          is_festival_contribution?: boolean
          is_pass_through?: boolean
          journal_entry_id?: string | null
          match_funding_amount?: number
          payment_method: Database["public"]["Enums"]["charity_payment_method"]
          payment_reference?: string | null
          purpose?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          authorised_by?: Database["public"]["Enums"]["charity_authorised_by"]
          banked_by?: string | null
          banked_date?: string | null
          charity_id?: string
          confirmation_received?: boolean
          created_at?: string
          created_by?: string | null
          donation_date?: string
          from_relief_chest?: boolean
          id?: string
          is_festival_contribution?: boolean
          is_pass_through?: boolean
          journal_entry_id?: string | null
          match_funding_amount?: number
          payment_method?: Database["public"]["Enums"]["charity_payment_method"]
          payment_reference?: string | null
          purpose?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "charity_donations_charity_id_fkey"
            columns: ["charity_id"]
            isOneToOne: false
            referencedRelation: "charity_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charity_donations_charity_id_fkey"
            columns: ["charity_id"]
            isOneToOne: false
            referencedRelation: "public_charity_year_breakdown"
            referencedColumns: ["charity_id"]
          },
          {
            foreignKeyName: "charity_donations_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      charity_festival_settings: {
        Row: {
          bronze_target_amount: number | null
          created_at: string
          festival_name: string
          festival_notes: string | null
          id: string
          platinum_target_amount: number | null
          public_feed_start_amount: number
          public_feed_start_date: string | null
          silver_target_amount: number | null
          singleton: boolean
          target_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bronze_target_amount?: number | null
          created_at?: string
          festival_name?: string
          festival_notes?: string | null
          id?: string
          platinum_target_amount?: number | null
          public_feed_start_amount?: number
          public_feed_start_date?: string | null
          silver_target_amount?: number | null
          singleton?: boolean
          target_amount?: number
          updated_at?: string
        }
        Update: {
          bronze_target_amount?: number | null
          created_at?: string
          festival_name?: string
          festival_notes?: string | null
          id?: string
          platinum_target_amount?: number | null
          public_feed_start_amount?: number
          public_feed_start_date?: string | null
          silver_target_amount?: number | null
          singleton?: boolean
          target_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      charity_ledger: {
        Row: {
          charity_number: string | null
          contact_name: string | null
          created_at: string
          description: string | null
          email: string | null
          id: string
          name: string
          phone: string | null
          status: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          charity_number?: string | null
          contact_name?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          name: string
          phone?: string | null
          status?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          charity_number?: string | null
          contact_name?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          status?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      charity_periodic_reports: {
        Row: {
          created_at: string
          created_by: string | null
          end_date: string
          finalised_at: string | null
          finalised_by: string | null
          id: string
          notes: string | null
          payload: NonNullable<Json>
          start_date: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          end_date: string
          finalised_at?: string | null
          finalised_by?: string | null
          id?: string
          notes?: string | null
          payload?: NonNullable<Json>
          start_date: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          end_date?: string
          finalised_at?: string | null
          finalised_by?: string | null
          id?: string
          notes?: string | null
          payload?: NonNullable<Json>
          start_date?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      charity_public_feed_metrics: {
        Row: {
          current_year_total: number
          festival_name: string
          festival_target_amount: number
          festival_total: number
          public_feed_start_date: string | null
          singleton: boolean
          total_raised: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          current_year_total?: number
          festival_name?: string
          festival_target_amount?: number
          festival_total?: number
          public_feed_start_date?: string | null
          singleton?: boolean
          total_raised?: number
          updated_at?: string
        }
        Update: {
          current_year_total?: number
          festival_name?: string
          festival_target_amount?: number
          festival_total?: number
          public_feed_start_date?: string | null
          singleton?: boolean
          total_raised?: number
          updated_at?: string
        }
        Relationships: []
      }
      chart_of_accounts: {
        Row: {
          account_type: string
          code: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_type: string
          code: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          account_type?: string
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      dues_payments: {
        Row: {
          amount_pence: number
          created_at: string
          id: string
          member_id: string
          method: string | null
          note: string | null
          occurred_at: string
          status: string
          stripe_charge_id: string | null
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          subscription_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          created_at?: string
          id?: string
          member_id: string
          method?: string | null
          note?: string | null
          occurred_at?: string
          status?: string
          stripe_charge_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_refund_id?: string | null
          subscription_id: string
          type: string
        }
        Update: {
          amount_pence?: number
          created_at?: string
          id?: string
          member_id?: string
          method?: string | null
          note?: string | null
          occurred_at?: string
          status?: string
          stripe_charge_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_refund_id?: string | null
          subscription_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "dues_payments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "dues_payments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dues_payments_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "dues_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      dues_settings: {
        Row: {
          annual_amount_pence: number
          applied_at: string | null
          created_at: string
          created_by: string | null
          effective_lodge_year: number
          id: string
          notice_required: boolean
          notice_sent_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          annual_amount_pence: number
          applied_at?: string | null
          created_at?: string
          created_by?: string | null
          effective_lodge_year: number
          id?: string
          notice_required?: boolean
          notice_sent_at?: string | null
          updated_at?: string
        }
        Update: {
          annual_amount_pence?: number
          applied_at?: string | null
          created_at?: string
          created_by?: string | null
          effective_lodge_year?: number
          id?: string
          notice_required?: boolean
          notice_sent_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      dues_subscriptions: {
        Row: {
          amount_pence: number
          created_at: string
          credit_balance_pence: number
          id: string
          lodge_year: number
          member_id: string
          method: string
          plan: string
          status: string
          stripe_checkout_session_id: string | null
          stripe_customer_id: string | null
          stripe_payment_intent_id: string | null
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          created_at?: string
          credit_balance_pence?: number
          id?: string
          lodge_year: number
          member_id: string
          method: string
          plan: string
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_pence?: number
          created_at?: string
          credit_balance_pence?: number
          id?: string
          lodge_year?: number
          member_id?: string
          method?: string
          plan?: string
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dues_subscriptions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "dues_subscriptions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      event_accounts: {
        Row: {
          adult_price_pence: number | null
          archived_at: string | null
          balance_due_date: string | null
          booking_deadline: string | null
          capacity: number | null
          child_price_pence: number | null
          created_at: string
          created_by: string | null
          deposit_percent: number | null
          dietary_choices: NonNullable<Json>
          dress_code: string | null
          end_time: string | null
          event_date: string
          event_type: string
          events_notify_email: string | null
          fee_cover_enabled: boolean
          highlights: NonNullable<Json>
          hosting_lodges: string[]
          id: string
          intro_copy: string | null
          is_public: boolean
          menu_items: NonNullable<Json>
          modules: NonNullable<Json>
          name: string
          og_image_url: string | null
          payment_mode: string
          promote_publicly: boolean
          public_title: string | null
          reference_prefix: string | null
          seo_description: string | null
          seo_title: string | null
          short_link: string | null
          slug: string | null
          start_time: string | null
          statement_descriptor: string | null
          status: string
          tagline: string | null
          theme: string
          unit_id: string
          updated_at: string
          useful_stuff: NonNullable<Json>
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          adult_price_pence?: number | null
          archived_at?: string | null
          balance_due_date?: string | null
          booking_deadline?: string | null
          capacity?: number | null
          child_price_pence?: number | null
          created_at?: string
          created_by?: string | null
          deposit_percent?: number | null
          dietary_choices?: NonNullable<Json>
          dress_code?: string | null
          end_time?: string | null
          event_date: string
          event_type?: string
          events_notify_email?: string | null
          fee_cover_enabled?: boolean
          highlights?: NonNullable<Json>
          hosting_lodges?: string[]
          id?: string
          intro_copy?: string | null
          is_public?: boolean
          menu_items?: NonNullable<Json>
          modules?: NonNullable<Json>
          name: string
          og_image_url?: string | null
          payment_mode?: string
          promote_publicly?: boolean
          public_title?: string | null
          reference_prefix?: string | null
          seo_description?: string | null
          seo_title?: string | null
          short_link?: string | null
          slug?: string | null
          start_time?: string | null
          statement_descriptor?: string | null
          status?: string
          tagline?: string | null
          theme?: string
          unit_id: string
          updated_at?: string
          useful_stuff?: NonNullable<Json>
          venue?: string | null
        }
        Update: {
          adult_price_pence?: number | null
          archived_at?: string | null
          balance_due_date?: string | null
          booking_deadline?: string | null
          capacity?: number | null
          child_price_pence?: number | null
          created_at?: string
          created_by?: string | null
          deposit_percent?: number | null
          dietary_choices?: NonNullable<Json>
          dress_code?: string | null
          end_time?: string | null
          event_date?: string
          event_type?: string
          events_notify_email?: string | null
          fee_cover_enabled?: boolean
          highlights?: NonNullable<Json>
          hosting_lodges?: string[]
          id?: string
          intro_copy?: string | null
          is_public?: boolean
          menu_items?: NonNullable<Json>
          modules?: NonNullable<Json>
          name?: string
          og_image_url?: string | null
          payment_mode?: string
          promote_publicly?: boolean
          public_title?: string | null
          reference_prefix?: string | null
          seo_description?: string | null
          seo_title?: string | null
          short_link?: string | null
          slug?: string | null
          start_time?: string | null
          statement_descriptor?: string | null
          status?: string
          tagline?: string | null
          theme?: string
          unit_id?: string
          updated_at?: string
          useful_stuff?: NonNullable<Json>
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_accounts_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      event_booking_balance_tokens: {
        Row: {
          booking_id: string
          created_at: string
          token: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          token: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_booking_balance_tokens_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "event_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      event_booking_items: {
        Row: {
          booking_id: string
          catalogue_item_id: string | null
          category_name: string | null
          created_at: string
          event_id: string
          id: string
          kind: string
          line_total_pence: number | null
          name_snapshot: string
          quantity: number
          unit_note_snapshot: string | null
          unit_price_pence: number
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          catalogue_item_id?: string | null
          category_name?: string | null
          created_at?: string
          event_id: string
          id?: string
          kind: string
          line_total_pence?: never
          name_snapshot: string
          quantity: number
          unit_note_snapshot?: string | null
          unit_price_pence: number
        }
        Update: {
          booking_id?: string
          catalogue_item_id?: string | null
          category_name?: string | null
          created_at?: string
          event_id?: string
          id?: string
          kind?: string
          line_total_pence?: never
          name_snapshot?: string
          quantity?: number
          unit_note_snapshot?: string | null
          unit_price_pence?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_booking_items_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "event_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_booking_items_catalogue_item_id_fkey"
            columns: ["catalogue_item_id"]
            isOneToOne: false
            referencedRelation: "event_catalogue_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_booking_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_booking_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_booking_payments: {
        Row: {
          amount_pence: number
          booking_id: string
          created_at: string
          fee_pence: number
          id: string
          kind: string
          manual_method: string | null
          method: string
          note: string | null
          paid_at: string | null
          recorded_at: string | null
          recorded_by: string | null
          reference: string | null
          refunded_pence: number
          request_id: string | null
          status: string
          stripe_balance_transaction_id: string | null
          stripe_fee_pence: number | null
          stripe_net_pence: number | null
          stripe_other_fees_pence: number
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          booking_id: string
          created_at?: string
          fee_pence?: number
          id?: string
          kind: string
          manual_method?: string | null
          method: string
          note?: string | null
          paid_at?: string | null
          recorded_at?: string | null
          recorded_by?: string | null
          reference?: string | null
          refunded_pence?: number
          request_id?: string | null
          status?: string
          stripe_balance_transaction_id?: string | null
          stripe_fee_pence?: number | null
          stripe_net_pence?: number | null
          stripe_other_fees_pence?: number
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_pence?: number
          booking_id?: string
          created_at?: string
          fee_pence?: number
          id?: string
          kind?: string
          manual_method?: string | null
          method?: string
          note?: string | null
          paid_at?: string | null
          recorded_at?: string | null
          recorded_by?: string | null
          reference?: string | null
          refunded_pence?: number
          request_id?: string | null
          status?: string
          stripe_balance_transaction_id?: string | null
          stripe_fee_pence?: number | null
          stripe_net_pence?: number | null
          stripe_other_fees_pence?: number
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_booking_payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "event_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      event_booking_reminders: {
        Row: {
          booking_id: string
          id: string
          kind: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          id?: string
          kind: string
          sent_at?: string
        }
        Update: {
          booking_id?: string
          id?: string
          kind?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_booking_reminders_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "event_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      event_bookings: {
        Row: {
          access_token: string
          adult_count: number
          amount_paid_pence: number
          balance_due_date: string | null
          balance_due_pence: number
          balance_method: string | null
          balance_paid: boolean
          balance_pence: number
          bank_instructions: Json | null
          child_count: number
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          deposit_method: string | null
          deposit_paid: boolean
          deposit_pence: number
          event_id: string
          fee_pence: number
          fees_paid_pence: number
          guest_requests: string | null
          id: string
          is_placeholder: boolean
          items_subtotal_pence: number
          lodge_label: string | null
          member_id: string | null
          notes: string | null
          paid_at: string | null
          payer_name: string
          payment_method: string | null
          payment_plan: string
          payment_status: string
          reference: string | null
          refunded_pence: number
          source: string
          stripe_balance_transaction_id: string | null
          stripe_customer_id: string | null
          stripe_fee_pence: number | null
          stripe_net_pence: number | null
          stripe_other_fees_pence: number
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          subtotal_pence: number | null
          ticket_count: number
          tickets_subtotal_pence: number | null
          total_pence: number | null
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          adult_count?: number
          amount_paid_pence?: number
          balance_due_date?: string | null
          balance_due_pence?: number
          balance_method?: string | null
          balance_paid?: boolean
          balance_pence?: number
          bank_instructions?: Json | null
          child_count?: number
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          deposit_method?: string | null
          deposit_paid?: boolean
          deposit_pence?: number
          event_id: string
          fee_pence?: number
          fees_paid_pence?: number
          guest_requests?: string | null
          id?: string
          is_placeholder?: boolean
          items_subtotal_pence?: number
          lodge_label?: string | null
          member_id?: string | null
          notes?: string | null
          paid_at?: string | null
          payer_name: string
          payment_method?: string | null
          payment_plan?: string
          payment_status?: string
          reference?: string | null
          refunded_pence?: number
          source?: string
          stripe_balance_transaction_id?: string | null
          stripe_customer_id?: string | null
          stripe_fee_pence?: number | null
          stripe_net_pence?: number | null
          stripe_other_fees_pence?: number
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          subtotal_pence?: number | null
          ticket_count?: number
          tickets_subtotal_pence?: number | null
          total_pence?: number | null
          unit_id: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          adult_count?: number
          amount_paid_pence?: number
          balance_due_date?: string | null
          balance_due_pence?: number
          balance_method?: string | null
          balance_paid?: boolean
          balance_pence?: number
          bank_instructions?: Json | null
          child_count?: number
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          deposit_method?: string | null
          deposit_paid?: boolean
          deposit_pence?: number
          event_id?: string
          fee_pence?: number
          fees_paid_pence?: number
          guest_requests?: string | null
          id?: string
          is_placeholder?: boolean
          items_subtotal_pence?: number
          lodge_label?: string | null
          member_id?: string | null
          notes?: string | null
          paid_at?: string | null
          payer_name?: string
          payment_method?: string | null
          payment_plan?: string
          payment_status?: string
          reference?: string | null
          refunded_pence?: number
          source?: string
          stripe_balance_transaction_id?: string | null
          stripe_customer_id?: string | null
          stripe_fee_pence?: number | null
          stripe_net_pence?: number | null
          stripe_other_fees_pence?: number
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          subtotal_pence?: number | null
          ticket_count?: number
          tickets_subtotal_pence?: number | null
          total_pence?: number | null
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_bookings_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_bookings_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_bookings_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "event_bookings_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_bookings_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      event_budget_lines: {
        Row: {
          category: string
          created_at: string
          event_id: string
          id: string
          line_type: string
          planned_pence: number
          quantity: number | null
          system_key: string | null
          unit_cost_pence: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          event_id: string
          id?: string
          line_type?: string
          planned_pence?: number
          quantity?: number | null
          system_key?: string | null
          unit_cost_pence?: number | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          event_id?: string
          id?: string
          line_type?: string
          planned_pence?: number
          quantity?: number | null
          system_key?: string | null
          unit_cost_pence?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_budget_lines_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_budget_lines_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_catalogue_categories: {
        Row: {
          created_at: string
          event_id: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_catalogue_categories_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_catalogue_categories_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_catalogue_items: {
        Row: {
          active: boolean
          category_id: string
          created_at: string
          description: string | null
          event_id: string
          id: string
          kind: string
          max_per_booking: number | null
          name: string
          price_pence: number
          sort_order: number
          unit_note: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category_id: string
          created_at?: string
          description?: string | null
          event_id: string
          id?: string
          kind?: string
          max_per_booking?: number | null
          name: string
          price_pence: number
          sort_order?: number
          unit_note?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          category_id?: string
          created_at?: string
          description?: string | null
          event_id?: string
          id?: string
          kind?: string
          max_per_booking?: number | null
          name?: string
          price_pence?: number
          sort_order?: number
          unit_note?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_catalogue_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "event_catalogue_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_catalogue_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_catalogue_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_course_options: {
        Row: {
          active: boolean
          course_id: string
          created_at: string
          description: string | null
          dietary_tags: string[]
          event_id: string
          id: string
          label: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          course_id: string
          created_at?: string
          description?: string | null
          dietary_tags?: string[]
          event_id: string
          id?: string
          label: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          course_id?: string
          created_at?: string
          description?: string | null
          dietary_tags?: string[]
          event_id?: string
          id?: string
          label?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_course_options_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "event_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_course_options_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_course_options_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_courses: {
        Row: {
          created_at: string
          event_id: string
          id: string
          menu_set: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          menu_set?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          menu_set?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_courses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_courses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_guest_course_choices: {
        Row: {
          booking_id: string
          course_id: string | null
          course_name_snapshot: string
          created_at: string
          decide_later: boolean
          event_id: string
          guest_id: string
          id: string
          option_id: string | null
          option_label_snapshot: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          course_id?: string | null
          course_name_snapshot: string
          created_at?: string
          decide_later?: boolean
          event_id: string
          guest_id: string
          id?: string
          option_id?: string | null
          option_label_snapshot?: string | null
        }
        Update: {
          booking_id?: string
          course_id?: string | null
          course_name_snapshot?: string
          created_at?: string
          decide_later?: boolean
          event_id?: string
          guest_id?: string
          id?: string
          option_id?: string | null
          option_label_snapshot?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_guest_course_choices_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "event_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_guest_course_choices_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "event_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_guest_course_choices_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_guest_course_choices_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_guest_course_choices_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "event_guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_guest_course_choices_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "event_course_options"
            referencedColumns: ["id"]
          },
        ]
      }
      event_guests: {
        Row: {
          age: number | null
          allergies: string | null
          booking_id: string
          created_at: string
          dietary_choice: string | null
          id: string
          is_child: boolean
          is_female: boolean
          is_vip: boolean
          menu_choice: string | null
          name: string | null
          seating_preference: string | null
          updated_at: string
          wine_preorder: string | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          allergies?: string | null
          booking_id: string
          created_at?: string
          dietary_choice?: string | null
          id?: string
          is_child?: boolean
          is_female?: boolean
          is_vip?: boolean
          menu_choice?: string | null
          name?: string | null
          seating_preference?: string | null
          updated_at?: string
          wine_preorder?: string | null
        }
        Update: {
          age?: number | null
          allergies?: string | null
          booking_id?: string
          created_at?: string
          dietary_choice?: string | null
          id?: string
          is_child?: boolean
          is_female?: boolean
          is_vip?: boolean
          menu_choice?: string | null
          name?: string | null
          seating_preference?: string | null
          updated_at?: string
          wine_preorder?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_guests_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "event_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      event_info_blocks: {
        Row: {
          body: string | null
          created_at: string
          details: NonNullable<Json>
          event_id: string
          id: string
          image_alt: string | null
          image_path: string | null
          kind: string
          link_url: string | null
          sort_order: number
          title: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          details?: NonNullable<Json>
          event_id: string
          id?: string
          image_alt?: string | null
          image_path?: string | null
          kind?: string
          link_url?: string | null
          sort_order?: number
          title: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          body?: string | null
          created_at?: string
          details?: NonNullable<Json>
          event_id?: string
          id?: string
          image_alt?: string | null
          image_path?: string | null
          kind?: string
          link_url?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "event_info_blocks_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_info_blocks_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_payout_allocations: {
        Row: {
          amount_pence: number
          created_at: string
          created_by: string | null
          event_id: string
          id: string
          payout_id: string
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          created_at?: string
          created_by?: string | null
          event_id: string
          id?: string
          payout_id: string
        }
        Update: {
          amount_pence?: number
          created_at?: string
          created_by?: string | null
          event_id?: string
          id?: string
          payout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_payout_allocations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_payout_allocations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_payout_allocations_payout_id_fkey"
            columns: ["payout_id"]
            isOneToOne: false
            referencedRelation: "event_stripe_payouts"
            referencedColumns: ["id"]
          },
        ]
      }
      event_stripe_payouts: {
        Row: {
          amount_pence: number
          arrival_date: string
          created_at: string
          currency: string
          id: string
          status: string
          stripe_payout_id: string
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          arrival_date: string
          created_at?: string
          currency?: string
          id?: string
          status: string
          stripe_payout_id: string
        }
        Update: {
          amount_pence?: number
          arrival_date?: string
          created_at?: string
          currency?: string
          id?: string
          status?: string
          stripe_payout_id?: string
        }
        Relationships: []
      }
      festive_board_attendance: {
        Row: {
          amount_pence: number
          attendance_status: Database["public"]["Enums"]["festive_attendance_status"]
          booking_id: string | null
          created_at: string
          created_by: string | null
          dietary: string | null
          email: string | null
          id: string
          is_meeting_only: boolean
          meeting_id: string
          member_id: string | null
          notes: string | null
          payment_method: Database["public"]["Enums"]["festive_payment_method"]
          source: Database["public"]["Enums"]["attendance_source"]
          source_booking_id: string | null
          suspected_member_id: string | null
          updated_at: string
          visitor_lodge_name: string | null
          visitor_lodge_number: string | null
          visitor_name: string | null
        }
        ComputedFields: never
        Insert: {
          amount_pence?: number
          attendance_status?: Database["public"]["Enums"]["festive_attendance_status"]
          booking_id?: string | null
          created_at?: string
          created_by?: string | null
          dietary?: string | null
          email?: string | null
          id?: string
          is_meeting_only?: boolean
          meeting_id: string
          member_id?: string | null
          notes?: string | null
          payment_method?: Database["public"]["Enums"]["festive_payment_method"]
          source?: Database["public"]["Enums"]["attendance_source"]
          source_booking_id?: string | null
          suspected_member_id?: string | null
          updated_at?: string
          visitor_lodge_name?: string | null
          visitor_lodge_number?: string | null
          visitor_name?: string | null
        }
        Update: {
          amount_pence?: number
          attendance_status?: Database["public"]["Enums"]["festive_attendance_status"]
          booking_id?: string | null
          created_at?: string
          created_by?: string | null
          dietary?: string | null
          email?: string | null
          id?: string
          is_meeting_only?: boolean
          meeting_id?: string
          member_id?: string | null
          notes?: string | null
          payment_method?: Database["public"]["Enums"]["festive_payment_method"]
          source?: Database["public"]["Enums"]["attendance_source"]
          source_booking_id?: string | null
          suspected_member_id?: string | null
          updated_at?: string
          visitor_lodge_name?: string | null
          visitor_lodge_number?: string | null
          visitor_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "festive_board_attendance_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festive_board_attendance_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "festive_board_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festive_board_attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "festive_board_attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festive_board_attendance_suspected_member_id_fkey"
            columns: ["suspected_member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "festive_board_attendance_suspected_member_id_fkey"
            columns: ["suspected_member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      festive_board_meetings: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string
          created_by: string | null
          dining_price_pence: number
          event_key: string
          headcount_override: number | null
          id: string
          is_white_table: boolean
          lodge_event_id: string | null
          meeting_date: string
          meeting_type: Database["public"]["Enums"]["festive_meeting_type"]
          notes: string | null
          public_label: string | null
          series_id: string | null
          status: Database["public"]["Enums"]["meeting_status"]
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string | null
          dining_price_pence?: number
          event_key: string
          headcount_override?: number | null
          id?: string
          is_white_table?: boolean
          lodge_event_id?: string | null
          meeting_date: string
          meeting_type?: Database["public"]["Enums"]["festive_meeting_type"]
          notes?: string | null
          public_label?: string | null
          series_id?: string | null
          status?: Database["public"]["Enums"]["meeting_status"]
          unit_id: string
          updated_at?: string
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string | null
          dining_price_pence?: number
          event_key?: string
          headcount_override?: number | null
          id?: string
          is_white_table?: boolean
          lodge_event_id?: string | null
          meeting_date?: string
          meeting_type?: Database["public"]["Enums"]["festive_meeting_type"]
          notes?: string | null
          public_label?: string | null
          series_id?: string | null
          status?: Database["public"]["Enums"]["meeting_status"]
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "festive_board_meetings_lodge_event_id_fkey"
            columns: ["lodge_event_id"]
            isOneToOne: false
            referencedRelation: "lodge_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festive_board_meetings_lodge_event_id_fkey"
            columns: ["lodge_event_id"]
            isOneToOne: false
            referencedRelation: "public_lodge_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festive_board_meetings_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "meeting_series"
            referencedColumns: ["id"]
          },
        ]
      }
      installation_return_submissions: {
        Row: {
          cc_emails: string[]
          id: string
          lodge_document_id: string | null
          lodge_year: number
          note: string | null
          recipient_email: string
          secretary_changed: string | null
          sent_at: string
          sent_by: string
          sent_by_name: string | null
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          cc_emails?: string[]
          id?: string
          lodge_document_id?: string | null
          lodge_year: number
          note?: string | null
          recipient_email: string
          secretary_changed?: string | null
          sent_at?: string
          sent_by: string
          sent_by_name?: string | null
          storage_path: string
        }
        Update: {
          cc_emails?: string[]
          id?: string
          lodge_document_id?: string | null
          lodge_year?: number
          note?: string | null
          recipient_email?: string
          secretary_changed?: string | null
          sent_at?: string
          sent_by?: string
          sent_by_name?: string | null
          storage_path?: string
        }
        Relationships: []
      }
      installation_rule_settings: {
        Row: {
          applies_from_year: number | null
          consecration_date: string | null
          created_at: string
          default_venue: string | null
          election_month: number | null
          fixed_day: number | null
          id: string
          installation_month: number
          installation_ordinal: string | null
          installation_weekday: number | null
          mode: string
          ritual: string | null
          unit_id: string
          unit_number: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          applies_from_year?: number | null
          consecration_date?: string | null
          created_at?: string
          default_venue?: string | null
          election_month?: number | null
          fixed_day?: number | null
          id?: string
          installation_month: number
          installation_ordinal?: string | null
          installation_weekday?: number | null
          mode?: string
          ritual?: string | null
          unit_id: string
          unit_number?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          applies_from_year?: number | null
          consecration_date?: string | null
          created_at?: string
          default_venue?: string | null
          election_month?: number | null
          fixed_day?: number | null
          id?: string
          installation_month?: number
          installation_ordinal?: string | null
          installation_weekday?: number | null
          mode?: string
          ritual?: string | null
          unit_id?: string
          unit_number?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          attachment_name: string | null
          attachment_path: string | null
          attachment_size: number | null
          bank_reference: string | null
          created_at: string
          created_by: string | null
          description: string
          document_number: string | null
          entry_date: string
          entry_number: number
          id: string
          payee: string | null
          period_id: string | null
          reconciled: boolean
          source_id: string | null
          source_type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          bank_reference?: string | null
          created_at?: string
          created_by?: string | null
          description: string
          document_number?: string | null
          entry_date: string
          entry_number?: number
          id?: string
          payee?: string | null
          period_id?: string | null
          reconciled?: boolean
          source_id?: string | null
          source_type?: string | null
          updated_at?: string
        }
        Update: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          bank_reference?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          document_number?: string | null
          entry_date?: string
          entry_number?: number
          id?: string
          payee?: string | null
          period_id?: string | null
          reconciled?: boolean
          source_id?: string | null
          source_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "journal_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "treasurer_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_lines: {
        Row: {
          account_id: string
          created_at: string
          credit_pence: number
          debit_pence: number
          description: string | null
          entry_id: string
          event_id: string | null
          fund_code: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          credit_pence?: number
          debit_pence?: number
          description?: string | null
          entry_id: string
          event_id?: string | null
          fund_code?: string | null
          id?: string
        }
        Update: {
          account_id?: string
          created_at?: string
          credit_pence?: number
          debit_pence?: number
          description?: string | null
          entry_id?: string
          event_id?: string | null
          fund_code?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_lines_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_lines_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_lines_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      lodge_contact_settings: {
        Row: {
          assistant_secretary_email: string | null
          communications_email: string | null
          formal_sender_name: string | null
          guide_url: string
          lodge_postcode: string | null
          membership_cc_email: string
          secretary_email: string
          sender_name: string | null
          site_url: string | null
          unit_id: string
          updated_at: string
          updated_by: string | null
          webmaster_email: string | null
        }
        ComputedFields: never
        Insert: {
          assistant_secretary_email?: string | null
          communications_email?: string | null
          formal_sender_name?: string | null
          guide_url: string
          lodge_postcode?: string | null
          membership_cc_email: string
          secretary_email: string
          sender_name?: string | null
          site_url?: string | null
          unit_id: string
          updated_at?: string
          updated_by?: string | null
          webmaster_email?: string | null
        }
        Update: {
          assistant_secretary_email?: string | null
          communications_email?: string | null
          formal_sender_name?: string | null
          guide_url?: string
          lodge_postcode?: string | null
          membership_cc_email?: string
          secretary_email?: string
          sender_name?: string | null
          site_url?: string | null
          unit_id?: string
          updated_at?: string
          updated_by?: string | null
          webmaster_email?: string | null
        }
        Relationships: []
      }
      lodge_development_reports: {
        Row: {
          exec_summary: string | null
          generated_at: string
          generated_by: string | null
          id: string
          mentor_statement: string | null
          period_end: string
          period_start: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          exec_summary?: string | null
          generated_at?: string
          generated_by?: string | null
          id?: string
          mentor_statement?: string | null
          period_end: string
          period_start: string
          snapshot: NonNullable<Json>
        }
        Update: {
          exec_summary?: string | null
          generated_at?: string
          generated_by?: string | null
          id?: string
          mentor_statement?: string | null
          period_end?: string
          period_start?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: []
      }
      lodge_documents: {
        Row: {
          category: Database["public"]["Enums"]["doc_category"]
          created_at: string
          description: string | null
          file_path: string
          file_size_bytes: number | null
          id: string
          is_general: boolean
          required_degree: Database["public"]["Enums"]["masonic_degree"] | null
          title: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          category?: Database["public"]["Enums"]["doc_category"]
          created_at?: string
          description?: string | null
          file_path: string
          file_size_bytes?: number | null
          id?: string
          is_general?: boolean
          required_degree?: Database["public"]["Enums"]["masonic_degree"] | null
          title: string
          uploaded_by?: string | null
        }
        Update: {
          category?: Database["public"]["Enums"]["doc_category"]
          created_at?: string
          description?: string | null
          file_path?: string
          file_size_bytes?: number | null
          id?: string
          is_general?: boolean
          required_degree?: Database["public"]["Enums"]["masonic_degree"] | null
          title?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      lodge_event_courses: {
        Row: {
          course_label: string
          created_at: string
          description: string
          dish: string
          event_id: string
          id: string
          position: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_label: string
          created_at?: string
          description?: string
          dish: string
          event_id: string
          id?: string
          position?: number
          updated_at?: string
        }
        Update: {
          course_label?: string
          created_at?: string
          description?: string
          dish?: string
          event_id?: string
          id?: string
          position?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lodge_event_courses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "lodge_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lodge_event_courses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_lodge_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      lodge_event_dining_options: {
        Row: {
          created_at: string
          event_id: string
          id: string
          is_default: boolean
          label: string
          position: number
          price_pence: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          is_default?: boolean
          label: string
          position?: number
          price_pence: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          is_default?: boolean
          label?: string
          position?: number
          price_pence?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lodge_event_dining_options_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "lodge_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lodge_event_dining_options_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_lodge_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      lodge_events: {
        Row: {
          archived_at: string | null
          archived_by: string | null
          booking_deadline: string | null
          created_at: string
          dining_time: string
          dress_code: string
          event_date: string
          event_label: string
          header_image_url: string | null
          id: string
          intro: string
          intro_heading: string | null
          location: string
          published: boolean
          slug: string
          sort_order: number
          title: string
          tyling_time: string
          unit_id: string
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          archived_by?: string | null
          booking_deadline?: string | null
          created_at?: string
          dining_time?: string
          dress_code?: string
          event_date: string
          event_label?: string
          header_image_url?: string | null
          id?: string
          intro?: string
          intro_heading?: string | null
          location?: string
          published?: boolean
          slug: string
          sort_order?: number
          title: string
          tyling_time?: string
          unit_id: string
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          archived_at?: string | null
          archived_by?: string | null
          booking_deadline?: string | null
          created_at?: string
          dining_time?: string
          dress_code?: string
          event_date?: string
          event_label?: string
          header_image_url?: string | null
          id?: string
          intro?: string
          intro_heading?: string | null
          location?: string
          published?: boolean
          slug?: string
          sort_order?: number
          title?: string
          tyling_time?: string
          unit_id?: string
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lodge_events_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lodge_events_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      lodge_fee_settings: {
        Row: {
          pgl_registration_fee_pence: number
          ugle_registration_fee_pence: number
          under_25_discount_percent: number
          unit_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          pgl_registration_fee_pence: number
          ugle_registration_fee_pence: number
          under_25_discount_percent?: number
          unit_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          pgl_registration_fee_pence?: number
          ugle_registration_fee_pence?: number
          under_25_discount_percent?: number
          unit_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      lodge_property_images: {
        Row: {
          file_name: string
          file_size: number | null
          id: string
          property_item_id: string
          storage_path: string
          uploaded_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          file_name: string
          file_size?: number | null
          id?: string
          property_item_id: string
          storage_path: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          file_name?: string
          file_size?: number | null
          id?: string
          property_item_id?: string
          storage_path?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lodge_property_images_property_item_id_fkey"
            columns: ["property_item_id"]
            isOneToOne: false
            referencedRelation: "lodge_property_items"
            referencedColumns: ["id"]
          },
        ]
      }
      lodge_property_items: {
        Row: {
          condition: string | null
          count: number
          created_at: string
          date_acquired: string | null
          id: string
          item: string
          last_audited_date: string | null
          location: string | null
          notes: string | null
          updated_at: string
          value_pence: number
        }
        ComputedFields: never
        Insert: {
          condition?: string | null
          count?: number
          created_at?: string
          date_acquired?: string | null
          id?: string
          item: string
          last_audited_date?: string | null
          location?: string | null
          notes?: string | null
          updated_at?: string
          value_pence?: number
        }
        Update: {
          condition?: string | null
          count?: number
          created_at?: string
          date_acquired?: string | null
          id?: string
          item?: string
          last_audited_date?: string | null
          location?: string | null
          notes?: string | null
          updated_at?: string
          value_pence?: number
        }
        Relationships: []
      }
      lodge_socials: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          ends_at: string | null
          guest_count: number | null
          guest_emails: string[]
          id: string
          notified_at: string | null
          notified_member_count: number
          starts_at: string
          title: string
          unit_id: string
          updated_at: string
          venue: string
          working_group_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string | null
          guest_count?: never
          guest_emails?: string[]
          id?: string
          notified_at?: string | null
          notified_member_count?: number
          starts_at: string
          title: string
          unit_id: string
          updated_at?: string
          venue: string
          working_group_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string | null
          guest_count?: never
          guest_emails?: string[]
          id?: string
          notified_at?: string | null
          notified_member_count?: number
          starts_at?: string
          title?: string
          unit_id?: string
          updated_at?: string
          venue?: string
          working_group_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lodge_socials_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lodge_socials_working_group_id_fkey"
            columns: ["working_group_id"]
            isOneToOne: false
            referencedRelation: "working_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      lodge_template: {
        Row: {
          consecration_date: string | null
          cover_left_image_url: string | null
          cover_right_image_url: string | null
          created_at: string
          data_protection_text: string | null
          data_protection_text_short: string | null
          dining_booking_url: string | null
          honorary_members: string | null
          id: string
          lodge_name: string
          lodge_number: string
          lodge_representatives: NonNullable<Json>
          logo_url: string | null
          loi_details: string | null
          mcf_contact: string | null
          overseas_attendance_text: string | null
          progression_notice_text: string | null
          province: string
          provincial_website: string | null
          regular_meeting_pattern: string | null
          royal_arch_rep: string | null
          royal_arch_rep_member_id: string | null
          secretary_contact: string | null
          updated_at: string
          updated_by: string | null
          venue_address: string | null
          wm_contact: string | null
        }
        ComputedFields: never
        Insert: {
          consecration_date?: string | null
          cover_left_image_url?: string | null
          cover_right_image_url?: string | null
          created_at?: string
          data_protection_text?: string | null
          data_protection_text_short?: string | null
          dining_booking_url?: string | null
          honorary_members?: string | null
          id?: string
          lodge_name?: string
          lodge_number?: string
          lodge_representatives?: NonNullable<Json>
          logo_url?: string | null
          loi_details?: string | null
          mcf_contact?: string | null
          overseas_attendance_text?: string | null
          progression_notice_text?: string | null
          province?: string
          provincial_website?: string | null
          regular_meeting_pattern?: string | null
          royal_arch_rep?: string | null
          royal_arch_rep_member_id?: string | null
          secretary_contact?: string | null
          updated_at?: string
          updated_by?: string | null
          venue_address?: string | null
          wm_contact?: string | null
        }
        Update: {
          consecration_date?: string | null
          cover_left_image_url?: string | null
          cover_right_image_url?: string | null
          created_at?: string
          data_protection_text?: string | null
          data_protection_text_short?: string | null
          dining_booking_url?: string | null
          honorary_members?: string | null
          id?: string
          lodge_name?: string
          lodge_number?: string
          lodge_representatives?: NonNullable<Json>
          logo_url?: string | null
          loi_details?: string | null
          mcf_contact?: string | null
          overseas_attendance_text?: string | null
          progression_notice_text?: string | null
          province?: string
          provincial_website?: string | null
          regular_meeting_pattern?: string | null
          royal_arch_rep?: string | null
          royal_arch_rep_member_id?: string | null
          secretary_contact?: string | null
          updated_at?: string
          updated_by?: string | null
          venue_address?: string | null
          wm_contact?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lodge_template_royal_arch_rep_member_id_fkey"
            columns: ["royal_arch_rep_member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "lodge_template_royal_arch_rep_member_id_fkey"
            columns: ["royal_arch_rep_member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lodge_visits: {
        Row: {
          cost: string
          created_at: string
          created_by: string | null
          ends_at: string | null
          host_lodge_name: string
          host_lodge_number: string | null
          host_secretary_email: string
          host_secretary_name: string | null
          id: string
          notes: string | null
          notified_at: string | null
          notified_member_count: number
          notify_scope: string
          payment_details: string
          starts_at: string
          summons_filename: string | null
          summons_storage_path: string
          updated_at: string
          venue: string
          working_group_id: string | null
        }
        ComputedFields: never
        Insert: {
          cost: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          host_lodge_name: string
          host_lodge_number?: string | null
          host_secretary_email: string
          host_secretary_name?: string | null
          id?: string
          notes?: string | null
          notified_at?: string | null
          notified_member_count?: number
          notify_scope?: string
          payment_details: string
          starts_at: string
          summons_filename?: string | null
          summons_storage_path: string
          updated_at?: string
          venue: string
          working_group_id?: string | null
        }
        Update: {
          cost?: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          host_lodge_name?: string
          host_lodge_number?: string | null
          host_secretary_email?: string
          host_secretary_name?: string | null
          id?: string
          notes?: string | null
          notified_at?: string | null
          notified_member_count?: number
          notify_scope?: string
          payment_details?: string
          starts_at?: string
          summons_filename?: string | null
          summons_storage_path?: string
          updated_at?: string
          venue?: string
          working_group_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lodge_visits_working_group_id_fkey"
            columns: ["working_group_id"]
            isOneToOne: false
            referencedRelation: "working_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      loi_attendance: {
        Row: {
          created_at: string
          id: string
          member_id: string
          part: string
          part_other: string | null
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          part: string
          part_other?: string | null
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          part?: string
          part_other?: string | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "loi_attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "loi_attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loi_attendance_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "loi_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      loi_part_assignments: {
        Row: {
          assigned_by: string | null
          created_at: string
          id: string
          loi_session_id: string
          member_id: string | null
          notes: string | null
          piece: string
          ritual_group: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          loi_session_id: string
          member_id?: string | null
          notes?: string | null
          piece: string
          ritual_group: string
          updated_at?: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          loi_session_id?: string
          member_id?: string | null
          notes?: string | null
          piece?: string
          ritual_group?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loi_part_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "loi_part_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loi_part_assignments_loi_session_id_fkey"
            columns: ["loi_session_id"]
            isOneToOne: false
            referencedRelation: "loi_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loi_part_assignments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "loi_part_assignments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      loi_schedule_entries: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          event_date: string
          id: string
          time_from: string
          time_to: string
          title: string
          unit_id: string
          updated_at: string
          updated_by: string | null
          venue: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date: string
          id?: string
          time_from?: string
          time_to?: string
          title?: string
          unit_id: string
          updated_at?: string
          updated_by?: string | null
          venue?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date?: string
          id?: string
          time_from?: string
          time_to?: string
          title?: string
          unit_id?: string
          updated_at?: string
          updated_by?: string | null
          venue?: string
        }
        Relationships: [
          {
            foreignKeyName: "loi_schedule_entries_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      loi_sessions: {
        Row: {
          created_at: string
          created_by: string | null
          focus: string
          focus_other: string | null
          id: string
          kpi_category: string | null
          notes: string | null
          session_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          focus: string
          focus_other?: string | null
          id?: string
          kpi_category?: string | null
          notes?: string | null
          session_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          focus?: string
          focus_other?: string | null
          id?: string
          kpi_category?: string | null
          notes?: string | null
          session_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      meeting_diary_audit: {
        Row: {
          action: string
          actor: string | null
          after: Json | null
          before: Json | null
          created_at: string
          id: string
          target_id: string | null
          target_table: string
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          id?: string
          target_id?: string | null
          target_table: string
          unit_id: string
        }
        Update: {
          action?: string
          actor?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          id?: string
          target_id?: string | null
          target_table?: string
          unit_id?: string
        }
        Relationships: []
      }
      meeting_minutes: {
        Row: {
          action_items: NonNullable<Json>
          apologies: string | null
          approved_date: string | null
          created_at: string
          created_by: string | null
          filed_agenda_document_id: string | null
          filed_document_id: string | null
          id: string
          lodge_event_id: string | null
          meeting_at: string | null
          meeting_date: string | null
          meeting_type: Database["public"]["Enums"]["meeting_minutes_type"]
          next_meeting_at: string | null
          next_meeting_date: string | null
          previous_minutes_note: string | null
          sections: NonNullable<Json>
          source: string
          status: Database["public"]["Enums"]["meeting_minutes_status"]
          title: string
          transcript_text: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_items?: NonNullable<Json>
          apologies?: string | null
          approved_date?: string | null
          created_at?: string
          created_by?: string | null
          filed_agenda_document_id?: string | null
          filed_document_id?: string | null
          id?: string
          lodge_event_id?: string | null
          meeting_at?: string | null
          meeting_date?: string | null
          meeting_type: Database["public"]["Enums"]["meeting_minutes_type"]
          next_meeting_at?: string | null
          next_meeting_date?: string | null
          previous_minutes_note?: string | null
          sections?: NonNullable<Json>
          source?: string
          status?: Database["public"]["Enums"]["meeting_minutes_status"]
          title: string
          transcript_text?: string | null
          updated_at?: string
        }
        Update: {
          action_items?: NonNullable<Json>
          apologies?: string | null
          approved_date?: string | null
          created_at?: string
          created_by?: string | null
          filed_agenda_document_id?: string | null
          filed_document_id?: string | null
          id?: string
          lodge_event_id?: string | null
          meeting_at?: string | null
          meeting_date?: string | null
          meeting_type?: Database["public"]["Enums"]["meeting_minutes_type"]
          next_meeting_at?: string | null
          next_meeting_date?: string | null
          previous_minutes_note?: string | null
          sections?: NonNullable<Json>
          source?: string
          status?: Database["public"]["Enums"]["meeting_minutes_status"]
          title?: string
          transcript_text?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_minutes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "meeting_minutes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_minutes_filed_agenda_document_id_fkey"
            columns: ["filed_agenda_document_id"]
            isOneToOne: false
            referencedRelation: "lodge_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_minutes_filed_document_id_fkey"
            columns: ["filed_document_id"]
            isOneToOne: false
            referencedRelation: "lodge_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_minutes_lodge_event_id_fkey"
            columns: ["lodge_event_id"]
            isOneToOne: false
            referencedRelation: "lodge_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_minutes_lodge_event_id_fkey"
            columns: ["lodge_event_id"]
            isOneToOne: false
            referencedRelation: "public_lodge_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_series: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          id: string
          meeting_type: Database["public"]["Enums"]["festive_meeting_type"]
          months: number[]
          name: string
          ordinal: string
          schedule: NonNullable<Json>
          unit_id: string
          updated_at: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          meeting_type?: Database["public"]["Enums"]["festive_meeting_type"]
          months?: number[]
          name: string
          ordinal: string
          schedule?: NonNullable<Json>
          unit_id: string
          updated_at?: string
          weekday: number
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          meeting_type?: Database["public"]["Enums"]["festive_meeting_type"]
          months?: number[]
          name?: string
          ordinal?: string
          schedule?: NonNullable<Json>
          unit_id?: string
          updated_at?: string
          weekday?: number
        }
        Relationships: []
      }
      member_calendar_tokens: {
        Row: {
          created_at: string
          fetch_count: number
          last_fetched_at: string | null
          member_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fetch_count?: number
          last_fetched_at?: string | null
          member_id: string
          token?: string
        }
        Update: {
          created_at?: string
          fetch_count?: number
          last_fetched_at?: string | null
          member_id?: string
          token?: string
        }
        Relationships: []
      }
      member_checklist_items: {
        Row: {
          completed_date: string | null
          id: string
          member_id: string
          mentor_notes: string | null
          order_index: number
          stage: string
          status: string
          target_date: string | null
          topic: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          completed_date?: string | null
          id?: string
          member_id: string
          mentor_notes?: string | null
          order_index?: number
          stage: string
          status?: string
          target_date?: string | null
          topic: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          completed_date?: string | null
          id?: string
          member_id?: string
          mentor_notes?: string | null
          order_index?: number
          stage?: string
          status?: string
          target_date?: string | null
          topic?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_checklist_items_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_checklist_items_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_checklist_items_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_checklist_items_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_development_records: {
        Row: {
          assigned_mentor_id: string | null
          created_at: string
          exemption_note: string | null
          exemption_reason: string | null
          last_checkin_date: string | null
          member_id: string
          mentoring_exempt: boolean
          passing_scheduled_date: string | null
          previous_masonic_experience: string | null
          raising_scheduled_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_mentor_id?: string | null
          created_at?: string
          exemption_note?: string | null
          exemption_reason?: string | null
          last_checkin_date?: string | null
          member_id: string
          mentoring_exempt?: boolean
          passing_scheduled_date?: string | null
          previous_masonic_experience?: string | null
          raising_scheduled_date?: string | null
          updated_at?: string
        }
        Update: {
          assigned_mentor_id?: string | null
          created_at?: string
          exemption_note?: string | null
          exemption_reason?: string | null
          last_checkin_date?: string | null
          member_id?: string
          mentoring_exempt?: boolean
          passing_scheduled_date?: string | null
          previous_masonic_experience?: string | null
          raising_scheduled_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_development_records_assigned_mentor_id_fkey"
            columns: ["assigned_mentor_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_development_records_assigned_mentor_id_fkey"
            columns: ["assigned_mentor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_development_records_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_development_records_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_engagement_log: {
        Row: {
          category: string
          created_at: string
          id: string
          logged_by: string | null
          member_id: string
          occurred_on: string
          summary: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          logged_by?: string | null
          member_id: string
          occurred_on: string
          summary: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          logged_by?: string | null
          member_id?: string
          occurred_on?: string
          summary?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_engagement_log_logged_by_fkey"
            columns: ["logged_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_engagement_log_logged_by_fkey"
            columns: ["logged_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_engagement_log_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_engagement_log_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_external_appointments: {
        Row: {
          created_at: string
          date_appointed: string | null
          date_installed: string | null
          id: string
          level: string
          masonic_year: string | null
          member_id: string
          notes: string | null
          office: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_appointed?: string | null
          date_installed?: string | null
          id?: string
          level?: string
          masonic_year?: string | null
          member_id: string
          notes?: string | null
          office: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date_appointed?: string | null
          date_installed?: string | null
          id?: string
          level?: string
          masonic_year?: string | null
          member_id?: string
          notes?: string | null
          office?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_external_appointments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_external_appointments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_newsletter_opt_outs: {
        Row: {
          created_at: string
          opted_out_at: string | null
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          opted_out_at?: string | null
          token?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          opted_out_at?: string | null
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_newsletter_opt_outs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_newsletter_opt_outs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_notices: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          event_date: string | null
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          event_date?: string | null
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          event_date?: string | null
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      member_preceptor_notes: {
        Row: {
          created_at: string
          id: string
          member_id: string
          notes: string | null
          piece: string
          ritual_group: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          notes?: string | null
          piece: string
          ritual_group: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          notes?: string | null
          piece?: string
          ritual_group?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_preceptor_notes_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_preceptor_notes_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_preceptor_notes_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_preceptor_notes_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_progression_status: {
        Row: {
          created_at: string
          member_id: string
          notes: string | null
          readiness: Database["public"]["Enums"]["progression_readiness"]
          seniority_initiation_date: string | null
          seniority_tiebreaker: number | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          member_id: string
          notes?: string | null
          readiness?: Database["public"]["Enums"]["progression_readiness"]
          seniority_initiation_date?: string | null
          seniority_tiebreaker?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          member_id?: string
          notes?: string | null
          readiness?: Database["public"]["Enums"]["progression_readiness"]
          seniority_initiation_date?: string | null
          seniority_tiebreaker?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_progression_status_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_progression_status_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_progression_status_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_progression_status_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_ritual_records: {
        Row: {
          date_assessed: string | null
          date_delivered_lodge: string | null
          date_delivered_loi: string | null
          date_first_learned: string | null
          degree: string | null
          id: string
          member_id: string
          notes: string | null
          order_index: number
          piece: string
          ritual_group: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          date_assessed?: string | null
          date_delivered_lodge?: string | null
          date_delivered_loi?: string | null
          date_first_learned?: string | null
          degree?: string | null
          id?: string
          member_id: string
          notes?: string | null
          order_index?: number
          piece: string
          ritual_group: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          date_assessed?: string | null
          date_delivered_lodge?: string | null
          date_delivered_loi?: string | null
          date_first_learned?: string | null
          degree?: string | null
          id?: string
          member_id?: string
          notes?: string | null
          order_index?: number
          piece?: string
          ritual_group?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_ritual_records_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_ritual_records_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_ritual_records_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_ritual_records_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_signatures: {
        Row: {
          active: boolean
          byte_size: number
          consent_date: string | null
          consent_note: string | null
          consent_recorded_by: string | null
          content_type: string
          created_at: string
          created_by: string
          height: number
          id: string
          member_id: string
          revoked_at: string | null
          revoked_by: string | null
          source: string
          storage_path: string
          unit_id: string
          width: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          byte_size: number
          consent_date?: string | null
          consent_note?: string | null
          consent_recorded_by?: string | null
          content_type?: string
          created_at?: string
          created_by: string
          height: number
          id?: string
          member_id: string
          revoked_at?: string | null
          revoked_by?: string | null
          source: string
          storage_path: string
          unit_id: string
          width: number
        }
        Update: {
          active?: boolean
          byte_size?: number
          consent_date?: string | null
          consent_note?: string | null
          consent_recorded_by?: string | null
          content_type?: string
          created_at?: string
          created_by?: string
          height?: number
          id?: string
          member_id?: string
          revoked_at?: string | null
          revoked_by?: string | null
          source?: string
          storage_path?: string
          unit_id?: string
          width?: number
        }
        Relationships: [
          {
            foreignKeyName: "member_signatures_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_signatures_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_signatures_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      member_status_history: {
        Row: {
          created_at: string
          effective_date: string
          id: string
          kind: string
          note: string | null
          profile_id: string
          recorded_by: string | null
          status: string
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          effective_date: string
          id?: string
          kind?: string
          note?: string | null
          profile_id: string
          recorded_by?: string | null
          status: string
          unit_id: string
        }
        Update: {
          created_at?: string
          effective_date?: string
          id?: string
          kind?: string
          note?: string | null
          profile_id?: string
          recorded_by?: string | null
          status?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_status_history_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_status_history_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_wm_terms: {
        Row: {
          created_at: string
          id: string
          member_id: string
          notes: string | null
          updated_at: string
          year_ended: number | null
          year_started: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          notes?: string | null
          updated_at?: string
          year_ended?: number | null
          year_started: number
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          notes?: string | null
          updated_at?: string
          year_ended?: number | null
          year_started?: number
        }
        Relationships: [
          {
            foreignKeyName: "member_wm_terms_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "member_wm_terms_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_enquiries: {
        Row: {
          converted_candidate_id: string | null
          created_at: string
          created_by: string | null
          email: string | null
          full_name: string
          id: string
          ip_address: string | null
          notes: string | null
          phone: string | null
          reason: string
          request_id: string | null
          source: string
          status: string
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          converted_candidate_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          full_name: string
          id?: string
          ip_address?: string | null
          notes?: string | null
          phone?: string | null
          reason: string
          request_id?: string | null
          source?: string
          status?: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          converted_candidate_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          full_name?: string
          id?: string
          ip_address?: string | null
          notes?: string | null
          phone?: string | null
          reason?: string
          request_id?: string | null
          source?: string
          status?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "membership_enquiries_converted_candidate_id_fkey"
            columns: ["converted_candidate_id"]
            isOneToOne: false
            referencedRelation: "candidates"
            referencedColumns: ["id"]
          },
        ]
      }
      module_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "module_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "module_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_broadcasts: {
        Row: {
          audience: string | null
          content: NonNullable<Json>
          content_visitors: NonNullable<Json>
          created_at: string
          error: string | null
          id: string
          recipient_count: number
          resend_audience_id: string | null
          resend_broadcast_id: string | null
          sent_by: string | null
          status: string
          subject: string
          target_list: string
          unified_content: boolean
        }
        ComputedFields: never
        Insert: {
          audience?: string | null
          content: NonNullable<Json>
          content_visitors?: NonNullable<Json>
          created_at?: string
          error?: string | null
          id?: string
          recipient_count?: number
          resend_audience_id?: string | null
          resend_broadcast_id?: string | null
          sent_by?: string | null
          status?: string
          subject: string
          target_list: string
          unified_content?: boolean
        }
        Update: {
          audience?: string | null
          content?: NonNullable<Json>
          content_visitors?: NonNullable<Json>
          created_at?: string
          error?: string | null
          id?: string
          recipient_count?: number
          resend_audience_id?: string | null
          resend_broadcast_id?: string | null
          sent_by?: string | null
          status?: string
          subject?: string
          target_list?: string
          unified_content?: boolean
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          confirm_sent_at: string | null
          confirm_token_hash: string | null
          confirmed: boolean
          confirmed_at: string | null
          created_at: string
          email: string
          id: string
          source: string
          unit_id: string
          unsubscribe_token: string
          unsubscribed_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confirm_sent_at?: string | null
          confirm_token_hash?: string | null
          confirmed?: boolean
          confirmed_at?: string | null
          created_at?: string
          email: string
          id?: string
          source?: string
          unit_id: string
          unsubscribe_token?: string
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Update: {
          confirm_sent_at?: string | null
          confirm_token_hash?: string | null
          confirmed?: boolean
          confirmed_at?: string | null
          created_at?: string
          email?: string
          id?: string
          source?: string
          unit_id?: string
          unsubscribe_token?: string
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      officer_appointment_audit: {
        Row: {
          acted_at: string
          acted_by: string | null
          acted_by_label: string
          action: string
          after_row: Json | null
          appointment_id: string | null
          before_row: Json | null
          id: number
          note: string | null
        }
        ComputedFields: never
        Insert: {
          acted_at?: string
          acted_by?: string | null
          acted_by_label?: string
          action: string
          after_row?: Json | null
          appointment_id?: string | null
          before_row?: Json | null
          id?: number
          note?: string | null
        }
        Update: {
          acted_at?: string
          acted_by?: string | null
          acted_by_label?: string
          action?: string
          after_row?: Json | null
          appointment_id?: string | null
          before_row?: Json | null
          id?: number
          note?: string | null
        }
        Relationships: []
      }
      officer_appointments: {
        Row: {
          appointed_on: string | null
          created_at: string
          display_name: string | null
          id: string
          is_projection: boolean
          lodge_year: number
          member_id: string | null
          override_by: string | null
          override_reason: string | null
          position_key: string
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appointed_on?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          is_projection?: boolean
          lodge_year: number
          member_id?: string | null
          override_by?: string | null
          override_reason?: string | null
          position_key: string
          unit_id: string
          updated_at?: string
        }
        Update: {
          appointed_on?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          is_projection?: boolean
          lodge_year?: number
          member_id?: string | null
          override_by?: string | null
          override_reason?: string | null
          position_key?: string
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "officer_appointments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "officer_appointments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "officer_appointments_override_by_fkey"
            columns: ["override_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "officer_appointments_override_by_fkey"
            columns: ["override_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "officer_appointments_position_key_fkey"
            columns: ["position_key"]
            isOneToOne: false
            referencedRelation: "officer_positions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "officer_appointments_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      officer_installation_dates: {
        Row: {
          created_at: string
          installation_date: string
          lodge_year: number
          notes: string | null
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          installation_date: string
          lodge_year: number
          notes?: string | null
          unit_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          installation_date?: string
          lodge_year?: number
          notes?: string | null
          unit_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      officer_positions: {
        Row: {
          active: boolean
          category: string
          include_in: NonNullable<Json>
          is_progressive: boolean
          key: string
          label: string
          order_index: number
          print_label: string | null
          unit_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string
          include_in?: NonNullable<Json>
          is_progressive?: boolean
          key: string
          label: string
          order_index: number
          print_label?: string | null
          unit_id?: string | null
        }
        Update: {
          active?: boolean
          category?: string
          include_in?: NonNullable<Json>
          is_progressive?: boolean
          key?: string
          label?: string
          order_index?: number
          print_label?: string | null
          unit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "officer_positions_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      past_masters: {
        Row: {
          created_at: string
          display_name: string
          id: string
          installed_on: string | null
          lodge_year: number
          member_id: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          installed_on?: string | null
          lodge_year: number
          member_id?: string | null
          source?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          installed_on?: string | null
          lodge_year?: number
          member_id?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "past_masters_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "past_masters_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_account_units: {
        Row: {
          created_at: string
          created_by: string | null
          email: string
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email: string
          unit_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string
          unit_id?: string
        }
        Relationships: []
      }
      poll_votes: {
        Row: {
          id: string
          member_id: string
          option_index: number
          poll_id: string
          voted_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          member_id: string
          option_index: number
          poll_id: string
          voted_at?: string
        }
        Update: {
          id?: string
          member_id?: string
          option_index?: number
          poll_id?: string
          voted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      polls: {
        Row: {
          closes_at: string | null
          created_at: string
          created_by: string | null
          id: string
          options: NonNullable<Json>
          question: string
          results_visibility: string
          status: string
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closes_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          options: NonNullable<Json>
          question: string
          results_visibility?: string
          status?: string
          unit_id: string
          updated_at?: string
        }
        Update: {
          closes_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          options?: NonNullable<Json>
          question?: string
          results_visibility?: string
          status?: string
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "polls_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          address_line3: string | null
          avatar_url: string | null
          county: string | null
          created_at: string
          date_of_birth: string | null
          degree: Database["public"]["Enums"]["masonic_degree"]
          dietary_requirements: string | null
          email: string | null
          first_name: string | null
          full_name: string | null
          grand_rank: string | null
          id: string
          initiation_date: string | null
          is_honorary_member: boolean
          is_past_master: boolean
          is_royal_arch: boolean
          is_test_account: boolean
          is_ugle_portal_registered: boolean
          joined_lodge_date: string | null
          joined_year: number | null
          last_name: string | null
          middle_name: string | null
          mmh_number: string | null
          mother_lodge: string | null
          office: string | null
          passing_date: string | null
          phone: string | null
          post_nominals: string | null
          postcode: string | null
          preferred_name: string | null
          proposer: string | null
          provincial_rank: string | null
          raising_date: string | null
          rank: string | null
          rose_croix_number: string | null
          royal_arch_date: string | null
          status: Database["public"]["Enums"]["member_status"]
          status_changed_at: string | null
          title: string | null
          town: string | null
          ugle_reg_number: string | null
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          address_line3?: string | null
          avatar_url?: string | null
          county?: string | null
          created_at?: string
          date_of_birth?: string | null
          degree?: Database["public"]["Enums"]["masonic_degree"]
          dietary_requirements?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          grand_rank?: string | null
          id: string
          initiation_date?: string | null
          is_honorary_member?: boolean
          is_past_master?: boolean
          is_royal_arch?: boolean
          is_test_account?: boolean
          is_ugle_portal_registered?: boolean
          joined_lodge_date?: string | null
          joined_year?: number | null
          last_name?: string | null
          middle_name?: string | null
          mmh_number?: string | null
          mother_lodge?: string | null
          office?: string | null
          passing_date?: string | null
          phone?: string | null
          post_nominals?: string | null
          postcode?: string | null
          preferred_name?: string | null
          proposer?: string | null
          provincial_rank?: string | null
          raising_date?: string | null
          rank?: string | null
          rose_croix_number?: string | null
          royal_arch_date?: string | null
          status?: Database["public"]["Enums"]["member_status"]
          status_changed_at?: string | null
          title?: string | null
          town?: string | null
          ugle_reg_number?: string | null
          unit_id: string
          updated_at?: string
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          address_line3?: string | null
          avatar_url?: string | null
          county?: string | null
          created_at?: string
          date_of_birth?: string | null
          degree?: Database["public"]["Enums"]["masonic_degree"]
          dietary_requirements?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          grand_rank?: string | null
          id?: string
          initiation_date?: string | null
          is_honorary_member?: boolean
          is_past_master?: boolean
          is_royal_arch?: boolean
          is_test_account?: boolean
          is_ugle_portal_registered?: boolean
          joined_lodge_date?: string | null
          joined_year?: number | null
          last_name?: string | null
          middle_name?: string | null
          mmh_number?: string | null
          mother_lodge?: string | null
          office?: string | null
          passing_date?: string | null
          phone?: string | null
          post_nominals?: string | null
          postcode?: string | null
          preferred_name?: string | null
          proposer?: string | null
          provincial_rank?: string | null
          raising_date?: string | null
          rank?: string | null
          rose_croix_number?: string | null
          royal_arch_date?: string | null
          status?: Database["public"]["Enums"]["member_status"]
          status_changed_at?: string | null
          title?: string | null
          town?: string | null
          ugle_reg_number?: string | null
          unit_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      provincial_return_submissions: {
        Row: {
          cc_emails: string[]
          id: string
          lodge_document_id: string | null
          lodge_year: number
          recipient_email: string
          sent_at: string
          sent_by: string | null
          sent_by_name: string | null
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          cc_emails?: string[]
          id?: string
          lodge_document_id?: string | null
          lodge_year: number
          recipient_email: string
          sent_at?: string
          sent_by?: string | null
          sent_by_name?: string | null
          storage_path: string
        }
        Update: {
          cc_emails?: string[]
          id?: string
          lodge_document_id?: string | null
          lodge_year?: number
          recipient_email?: string
          sent_at?: string
          sent_by?: string | null
          sent_by_name?: string | null
          storage_path?: string
        }
        Relationships: []
      }
      push_device_tokens: {
        Row: {
          created_at: string
          id: string
          last_seen_at: string
          member_id: string
          platform: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_seen_at?: string
          member_id: string
          platform: string
          token: string
        }
        Update: {
          created_at?: string
          id?: string
          last_seen_at?: string
          member_id?: string
          platform?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_device_tokens_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "push_device_tokens_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      regular_meeting_reminders_sent: {
        Row: {
          meeting_id: string
          member_id: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          meeting_id: string
          member_id: string
          sent_at?: string
        }
        Update: {
          meeting_id?: string
          member_id?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "regular_meeting_reminders_sent_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "festive_board_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      ritual_documents: {
        Row: {
          created_at: string
          description: string | null
          doc_type: Database["public"]["Enums"]["ritual_doc_type"]
          file_path: string
          file_size_bytes: number | null
          id: string
          is_general: boolean
          required_degree: Database["public"]["Enums"]["masonic_degree"]
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          doc_type?: Database["public"]["Enums"]["ritual_doc_type"]
          file_path: string
          file_size_bytes?: number | null
          id?: string
          is_general?: boolean
          required_degree?: Database["public"]["Enums"]["masonic_degree"]
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          doc_type?: Database["public"]["Enums"]["ritual_doc_type"]
          file_path?: string
          file_size_bytes?: number | null
          id?: string
          is_general?: boolean
          required_degree?: Database["public"]["Enums"]["masonic_degree"]
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      secretary_returns: {
        Row: {
          candidate_id: string | null
          created_at: string
          created_by: string | null
          date_due: string | null
          date_submitted: string | null
          file_path: string | null
          id: string
          masonic_year: number | null
          member_id: string | null
          notes: string | null
          reminder_lead_days: number | null
          return_type: Database["public"]["Enums"]["secretary_return_type"]
          status: Database["public"]["Enums"]["secretary_return_status"]
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          candidate_id?: string | null
          created_at?: string
          created_by?: string | null
          date_due?: string | null
          date_submitted?: string | null
          file_path?: string | null
          id?: string
          masonic_year?: number | null
          member_id?: string | null
          notes?: string | null
          reminder_lead_days?: number | null
          return_type: Database["public"]["Enums"]["secretary_return_type"]
          status?: Database["public"]["Enums"]["secretary_return_status"]
          unit_id: string
          updated_at?: string
        }
        Update: {
          candidate_id?: string | null
          created_at?: string
          created_by?: string | null
          date_due?: string | null
          date_submitted?: string | null
          file_path?: string | null
          id?: string
          masonic_year?: number | null
          member_id?: string | null
          notes?: string | null
          reminder_lead_days?: number | null
          return_type?: Database["public"]["Enums"]["secretary_return_type"]
          status?: Database["public"]["Enums"]["secretary_return_status"]
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "secretary_returns_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "candidates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "secretary_returns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "secretary_returns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "secretary_returns_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "secretary_returns_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "secretary_returns_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      signature_event_audit: {
        Row: {
          action: string
          actor_id: string
          consent_date: string | null
          consent_note: string | null
          created_at: string
          id: string
          member_id: string
          on_behalf: boolean
          signature_id: string | null
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          consent_date?: string | null
          consent_note?: string | null
          created_at?: string
          id?: string
          member_id: string
          on_behalf?: boolean
          signature_id?: string | null
          unit_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          consent_date?: string | null
          consent_note?: string | null
          created_at?: string
          id?: string
          member_id?: string
          on_behalf?: boolean
          signature_id?: string | null
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "signature_event_audit_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      signature_usage_audit: {
        Row: {
          form_key: string
          generated_at: string
          generated_by: string
          id: string
          lodge_year: number
          office_key: string
          output_path: string | null
          signature_id: string
          signer_member_id: string
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          form_key: string
          generated_at?: string
          generated_by: string
          id?: string
          lodge_year: number
          office_key: string
          output_path?: string | null
          signature_id: string
          signer_member_id: string
          unit_id: string
        }
        Update: {
          form_key?: string
          generated_at?: string
          generated_by?: string
          id?: string
          lodge_year?: number
          office_key?: string
          output_path?: string | null
          signature_id?: string
          signer_member_id?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "signature_usage_audit_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_payouts: {
        Row: {
          amount_pence: number
          arrival_date: string
          created_at: string
          currency: string
          env: string
          id: string
          journal_entry_id: string | null
          status: string
          stripe_payout_id: string
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          arrival_date: string
          created_at?: string
          currency?: string
          env: string
          id?: string
          journal_entry_id?: string | null
          status: string
          stripe_payout_id: string
        }
        Update: {
          amount_pence?: number
          arrival_date?: string
          created_at?: string
          currency?: string
          env?: string
          id?: string
          journal_entry_id?: string | null
          status?: string
          stripe_payout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stripe_payouts_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_reserve_pots: {
        Row: {
          annual_pence: number
          fund_code: string
          id: string
          label: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          annual_pence?: number
          fund_code: string
          id?: string
          label: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          annual_pence?: number
          fund_code?: string
          id?: string
          label?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      subscription_settings: {
        Row: {
          annual_rate_pence: number
          id: string
          relief_chest_pence: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          annual_rate_pence?: number
          id?: string
          relief_chest_pence?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          annual_rate_pence?: number
          id?: string
          relief_chest_pence?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      succession_risks: {
        Row: {
          created_at: string
          flagged_by: string | null
          id: string
          is_at_risk: boolean
          note: string | null
          role_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          flagged_by?: string | null
          id?: string
          is_at_risk?: boolean
          note?: string | null
          role_key: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          flagged_by?: string | null
          id?: string
          is_at_risk?: boolean
          note?: string | null
          role_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      summons_email_log: {
        Row: {
          error: string | null
          id: string
          recipient_email: string
          recipient_user_id: string | null
          sent_at: string
          status: string
          summons_id: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          id?: string
          recipient_email: string
          recipient_user_id?: string | null
          sent_at?: string
          status?: string
          summons_id: string
        }
        Update: {
          error?: string | null
          id?: string
          recipient_email?: string
          recipient_user_id?: string | null
          sent_at?: string
          status?: string
          summons_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "summons_email_log_summons_id_fkey"
            columns: ["summons_id"]
            isOneToOne: false
            referencedRelation: "summonses"
            referencedColumns: ["id"]
          },
        ]
      }
      summonses: {
        Row: {
          agenda: NonNullable<Json>
          candidates: NonNullable<Json>
          created_at: string
          created_by: string | null
          dining_deadline: string | null
          dining_enquiry_email: string | null
          dining_enquiry_name: string | null
          dining_menu: string | null
          dining_price: string | null
          dress_code: string | null
          id: string
          lodge_event_id: string | null
          meeting_date: string | null
          meeting_number: number
          meeting_time: string | null
          meeting_type: string | null
          minutes_confirmation_date: string | null
          next_meeting_date: string | null
          notice_overrides: NonNullable<Json>
          officer_night_date: string | null
          officer_night_notified_at: string | null
          officer_night_venue: string | null
          pdf_storage_path: string | null
          sent_at: string | null
          sent_to_count: number | null
          status: Database["public"]["Enums"]["summons_status"]
          unit_id: string
          updated_at: string
          visitors_notified_at: string | null
          visitors_notified_count: number | null
        }
        ComputedFields: never
        Insert: {
          agenda?: NonNullable<Json>
          candidates?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          dining_deadline?: string | null
          dining_enquiry_email?: string | null
          dining_enquiry_name?: string | null
          dining_menu?: string | null
          dining_price?: string | null
          dress_code?: string | null
          id?: string
          lodge_event_id?: string | null
          meeting_date?: string | null
          meeting_number: number
          meeting_time?: string | null
          meeting_type?: string | null
          minutes_confirmation_date?: string | null
          next_meeting_date?: string | null
          notice_overrides?: NonNullable<Json>
          officer_night_date?: string | null
          officer_night_notified_at?: string | null
          officer_night_venue?: string | null
          pdf_storage_path?: string | null
          sent_at?: string | null
          sent_to_count?: number | null
          status?: Database["public"]["Enums"]["summons_status"]
          unit_id: string
          updated_at?: string
          visitors_notified_at?: string | null
          visitors_notified_count?: number | null
        }
        Update: {
          agenda?: NonNullable<Json>
          candidates?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          dining_deadline?: string | null
          dining_enquiry_email?: string | null
          dining_enquiry_name?: string | null
          dining_menu?: string | null
          dining_price?: string | null
          dress_code?: string | null
          id?: string
          lodge_event_id?: string | null
          meeting_date?: string | null
          meeting_number?: number
          meeting_time?: string | null
          meeting_type?: string | null
          minutes_confirmation_date?: string | null
          next_meeting_date?: string | null
          notice_overrides?: NonNullable<Json>
          officer_night_date?: string | null
          officer_night_notified_at?: string | null
          officer_night_venue?: string | null
          pdf_storage_path?: string | null
          sent_at?: string | null
          sent_to_count?: number | null
          status?: Database["public"]["Enums"]["summons_status"]
          unit_id?: string
          updated_at?: string
          visitors_notified_at?: string | null
          visitors_notified_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "summonses_lodge_event_id_fkey"
            columns: ["lodge_event_id"]
            isOneToOne: false
            referencedRelation: "lodge_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "summonses_lodge_event_id_fkey"
            columns: ["lodge_event_id"]
            isOneToOne: false
            referencedRelation: "public_lodge_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "summonses_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      treasurer_annual_budgets: {
        Row: {
          created_at: string
          created_by: string | null
          expenditure_budget_pence: number | null
          id: string
          income_budget_pence: number | null
          label: string
          lodge_year_end: string
          lodge_year_start: string
          notes: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          expenditure_budget_pence?: number | null
          id?: string
          income_budget_pence?: number | null
          label: string
          lodge_year_end: string
          lodge_year_start: string
          notes?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expenditure_budget_pence?: number | null
          id?: string
          income_budget_pence?: number | null
          label?: string
          lodge_year_end?: string
          lodge_year_start?: string
          notes?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "treasurer_annual_budgets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "treasurer_annual_budgets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasurer_annual_budgets_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "treasurer_annual_budgets_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      treasurer_budget_lines: {
        Row: {
          account_id: string
          amount_pence: number
          created_at: string
          created_by: string | null
          id: string
          label: string
          lodge_year_end: string
          lodge_year_start: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount_pence?: number
          created_at?: string
          created_by?: string | null
          id?: string
          label: string
          lodge_year_end: string
          lodge_year_start: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_id?: string
          amount_pence?: number
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string
          lodge_year_end?: string
          lodge_year_start?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "treasurer_budget_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      treasurer_dining_invoices: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          invoice_date: string | null
          invoice_headcount: number | null
          invoice_number: string | null
          journal_entry_id: string | null
          meeting_id: string
          notes: string | null
          override_total_pence: number | null
          per_head_pence: number | null
          transaction_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_date?: string | null
          invoice_headcount?: number | null
          invoice_number?: string | null
          journal_entry_id?: string | null
          meeting_id: string
          notes?: string | null
          override_total_pence?: number | null
          per_head_pence?: number | null
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_date?: string | null
          invoice_headcount?: number | null
          invoice_number?: string | null
          journal_entry_id?: string | null
          meeting_id?: string
          notes?: string | null
          override_total_pence?: number | null
          per_head_pence?: number | null
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "treasurer_dining_invoices_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasurer_dining_invoices_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: true
            referencedRelation: "festive_board_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasurer_dining_invoices_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "treasurer_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      treasurer_periods: {
        Row: {
          created_at: string
          id: string
          label: string
          locked_at: string | null
          locked_by: string | null
          masonic_year: number | null
          meeting_id: string | null
          period_end: string | null
          period_start: string | null
          period_type: string
          status: string
          unlock_approved_by_secretary: boolean
          unlock_approved_by_treasurer: boolean
          unlock_reason: string | null
          unlock_requested_at: string | null
          unlock_requested_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          locked_at?: string | null
          locked_by?: string | null
          masonic_year?: number | null
          meeting_id?: string | null
          period_end?: string | null
          period_start?: string | null
          period_type?: string
          status?: string
          unlock_approved_by_secretary?: boolean
          unlock_approved_by_treasurer?: boolean
          unlock_reason?: string | null
          unlock_requested_at?: string | null
          unlock_requested_by?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          locked_at?: string | null
          locked_by?: string | null
          masonic_year?: number | null
          meeting_id?: string | null
          period_end?: string | null
          period_start?: string | null
          period_type?: string
          status?: string
          unlock_approved_by_secretary?: boolean
          unlock_approved_by_treasurer?: boolean
          unlock_reason?: string | null
          unlock_requested_at?: string | null
          unlock_requested_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "treasurer_periods_locked_by_fkey"
            columns: ["locked_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "treasurer_periods_locked_by_fkey"
            columns: ["locked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasurer_periods_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "festive_board_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasurer_periods_unlock_requested_by_fkey"
            columns: ["unlock_requested_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "treasurer_periods_unlock_requested_by_fkey"
            columns: ["unlock_requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      treasurer_reserve_budget_lines: {
        Row: {
          amount_pence: number
          created_at: string
          created_by: string | null
          id: string
          label: string
          lodge_year_end: string
          lodge_year_start: string
          pot_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount_pence?: number
          created_at?: string
          created_by?: string | null
          id?: string
          label: string
          lodge_year_end: string
          lodge_year_start: string
          pot_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          amount_pence?: number
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string
          lodge_year_end?: string
          lodge_year_start?: string
          pot_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "treasurer_reserve_budget_lines_pot_id_fkey"
            columns: ["pot_id"]
            isOneToOne: false
            referencedRelation: "subscription_reserve_pots"
            referencedColumns: ["id"]
          },
        ]
      }
      treasurer_transactions: {
        Row: {
          amount_pence: number
          attachment_name: string | null
          attachment_path: string | null
          attachment_size: number | null
          category: string
          created_at: string
          created_by: string | null
          description: string | null
          direction: string
          id: string
          payment_method: string
          period_id: string | null
          reconciled: boolean
          transaction_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          category: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          direction: string
          id?: string
          payment_method: string
          period_id?: string | null
          reconciled?: boolean
          transaction_date: string
          updated_at?: string
        }
        Update: {
          amount_pence?: number
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          direction?: string
          id?: string
          payment_method?: string
          period_id?: string | null
          reconciled?: boolean
          transaction_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "treasurer_transactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "treasurer_transactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treasurer_transactions_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "treasurer_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      treasurer_year_approval_rounds: {
        Row: {
          approval_id: string
          figures_snapshot: NonNullable<Json>
          id: string
          outcome: string | null
          round_number: number
          submitted_at: string
          submitted_by: string | null
          treasurer_remarks: string | null
        }
        ComputedFields: never
        Insert: {
          approval_id: string
          figures_snapshot: NonNullable<Json>
          id?: string
          outcome?: string | null
          round_number: number
          submitted_at?: string
          submitted_by?: string | null
          treasurer_remarks?: string | null
        }
        Update: {
          approval_id?: string
          figures_snapshot?: NonNullable<Json>
          id?: string
          outcome?: string | null
          round_number?: number
          submitted_at?: string
          submitted_by?: string | null
          treasurer_remarks?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "treasurer_year_approval_rounds_approval_id_fkey"
            columns: ["approval_id"]
            isOneToOne: false
            referencedRelation: "treasurer_year_approvals"
            referencedColumns: ["id"]
          },
        ]
      }
      treasurer_year_approvals: {
        Row: {
          accounts_sent_at: string | null
          accounts_sent_with_summons_id: string | null
          certified_pack_at: string | null
          certified_pack_path: string | null
          created_at: string
          figures_snapshot: Json | null
          id: string
          masonic_year: number
          round_number: number
          status: string
          submitted_at: string | null
          submitted_by: string | null
          treasurer_remarks: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accounts_sent_at?: string | null
          accounts_sent_with_summons_id?: string | null
          certified_pack_at?: string | null
          certified_pack_path?: string | null
          created_at?: string
          figures_snapshot?: Json | null
          id?: string
          masonic_year: number
          round_number?: number
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          treasurer_remarks?: string | null
          updated_at?: string
        }
        Update: {
          accounts_sent_at?: string | null
          accounts_sent_with_summons_id?: string | null
          certified_pack_at?: string | null
          certified_pack_path?: string | null
          created_at?: string
          figures_snapshot?: Json | null
          id?: string
          masonic_year?: number
          round_number?: number
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          treasurer_remarks?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "treasurer_year_approvals_accounts_sent_with_summons_id_fkey"
            columns: ["accounts_sent_with_summons_id"]
            isOneToOne: false
            referencedRelation: "summonses"
            referencedColumns: ["id"]
          },
        ]
      }
      treasurer_year_signoffs: {
        Row: {
          approval_id: string
          decision: string
          id: string
          note: string | null
          officer_role: string
          round_number: number
          signed_at: string
          signed_by: string
        }
        ComputedFields: never
        Insert: {
          approval_id: string
          decision: string
          id?: string
          note?: string | null
          officer_role: string
          round_number: number
          signed_at?: string
          signed_by?: string
        }
        Update: {
          approval_id?: string
          decision?: string
          id?: string
          note?: string | null
          officer_role?: string
          round_number?: number
          signed_at?: string
          signed_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "treasurer_year_signoffs_approval_id_fkey"
            columns: ["approval_id"]
            isOneToOne: false
            referencedRelation: "treasurer_year_approvals"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_domains: {
        Row: {
          created_at: string
          host: string
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          host: string
          unit_id: string
        }
        Update: {
          created_at?: string
          host?: string
          unit_id?: string
        }
        Relationships: []
      }
      unit_settings: {
        Row: {
          key: string
          unit_id: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          unit_id: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          unit_id?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "unit_settings_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_settings_audit: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          key: string
          new_value: Json | null
          old_value: Json | null
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          key: string
          new_value?: Json | null
          old_value?: Json | null
          unit_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          key?: string
          new_value?: Json | null
          old_value?: Json | null
          unit_id?: string
        }
        Relationships: []
      }
      units: {
        Row: {
          created_at: string
          id: string
          name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          name?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string | null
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
        ComputedFields: never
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
      venues: {
        Row: {
          address: string | null
          created_at: string
          dining_capacity: number
          display_lines: Json | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          dining_capacity: number
          display_lines?: Json | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          dining_capacity?: number
          display_lines?: Json | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      visitor_attendances: {
        Row: {
          created_at: string
          festive_board_attendance_id: string
          id: string
          visitor_contact_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          festive_board_attendance_id: string
          id?: string
          visitor_contact_id: string
        }
        Update: {
          created_at?: string
          festive_board_attendance_id?: string
          id?: string
          visitor_contact_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visitor_attendances_festive_board_attendance_id_fkey"
            columns: ["festive_board_attendance_id"]
            isOneToOne: true
            referencedRelation: "festive_board_attendance"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitor_attendances_visitor_contact_id_fkey"
            columns: ["visitor_contact_id"]
            isOneToOne: false
            referencedRelation: "visitor_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      visitor_contacts: {
        Row: {
          created_at: string
          email: string | null
          first_seen_at: string
          id: string
          last_seen_at: string
          lodge_name: string | null
          lodge_number: string | null
          name: string | null
          opted_out_at: string | null
          unit_id: string
          unsubscribe_token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          lodge_name?: string | null
          lodge_number?: string | null
          name?: string | null
          opted_out_at?: string | null
          unit_id: string
          unsubscribe_token?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          lodge_name?: string | null
          lodge_number?: string | null
          name?: string | null
          opted_out_at?: string | null
          unit_id?: string
          unsubscribe_token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "visitor_contacts_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      welfare_absences: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          member_id: string
          notes: string | null
          period_end: string | null
          period_start: string
          reason: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          member_id: string
          notes?: string | null
          period_end?: string | null
          period_start: string
          reason: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          member_id?: string
          notes?: string | null
          period_end?: string | null
          period_start?: string
          reason?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "welfare_absences_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "welfare_absences_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      welfare_correspondence: {
        Row: {
          attachment_name: string | null
          attachment_path: string | null
          attachment_size: number | null
          body: string | null
          correspondence_date: string
          created_at: string
          deleted_at: string | null
          direction: string
          id: string
          logged_by: string | null
          member_id: string | null
          method: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          body?: string | null
          correspondence_date?: string
          created_at?: string
          deleted_at?: string | null
          direction: string
          id?: string
          logged_by?: string | null
          member_id?: string | null
          method: string
          subject: string
          updated_at?: string
        }
        Update: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          body?: string | null
          correspondence_date?: string
          created_at?: string
          deleted_at?: string | null
          direction?: string
          id?: string
          logged_by?: string | null
          member_id?: string | null
          method?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "welfare_correspondence_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "welfare_correspondence_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      welfare_life_events: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          event_date: string
          event_type: string
          id: string
          member_id: string
          notes: string | null
          recurring: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          event_date: string
          event_type: string
          id?: string
          member_id: string
          notes?: string | null
          recurring?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          event_date?: string
          event_type?: string
          id?: string
          member_id?: string
          notes?: string | null
          recurring?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "welfare_life_events_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "welfare_life_events_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      welfare_log_entries: {
        Row: {
          action_taken: string | null
          contact_date: string
          contact_nature: Database["public"]["Enums"]["welfare_contact_nature"]
          contact_type: Database["public"]["Enums"]["welfare_contact_type"]
          created_at: string
          deleted_at: string | null
          follow_up_date: string | null
          id: string
          is_system: boolean
          logged_by: string | null
          member_id: string
          nature_detail: string | null
          notes: string | null
          system_key: string | null
          system_reason: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          contact_date?: string
          contact_nature: Database["public"]["Enums"]["welfare_contact_nature"]
          contact_type: Database["public"]["Enums"]["welfare_contact_type"]
          created_at?: string
          deleted_at?: string | null
          follow_up_date?: string | null
          id?: string
          is_system?: boolean
          logged_by?: string | null
          member_id: string
          nature_detail?: string | null
          notes?: string | null
          system_key?: string | null
          system_reason?: string | null
          updated_at?: string
        }
        Update: {
          action_taken?: string | null
          contact_date?: string
          contact_nature?: Database["public"]["Enums"]["welfare_contact_nature"]
          contact_type?: Database["public"]["Enums"]["welfare_contact_type"]
          created_at?: string
          deleted_at?: string | null
          follow_up_date?: string | null
          id?: string
          is_system?: boolean
          logged_by?: string | null
          member_id?: string
          nature_detail?: string | null
          notes?: string | null
          system_key?: string | null
          system_reason?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "welfare_log_entries_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "welfare_log_entries_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      welfare_member_status: {
        Row: {
          created_at: string
          member_id: string
          notes: string | null
          status: Database["public"]["Enums"]["welfare_status_level"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          member_id: string
          notes?: string | null
          status?: Database["public"]["Enums"]["welfare_status_level"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          member_id?: string
          notes?: string | null
          status?: Database["public"]["Enums"]["welfare_status_level"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "welfare_member_status_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "welfare_member_status_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      welfare_rmtgb_referrals: {
        Row: {
          closed_date: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          member_id: string
          outcome: string | null
          referral_date: string
          referral_type: string
          status: string
          summary: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closed_date?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          member_id: string
          outcome?: string | null
          referral_date?: string
          referral_type: string
          status?: string
          summary: string
          updated_at?: string
        }
        Update: {
          closed_date?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          member_id?: string
          outcome?: string | null
          referral_date?: string
          referral_type?: string
          status?: string
          summary?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "welfare_rmtgb_referrals_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "welfare_rmtgb_referrals_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      working_group_activities: {
        Row: {
          activity_date: string
          created_at: string
          id: string
          kind: string
          logged_by: string | null
          notes: string | null
          title: string
          updated_at: string
          working_group_id: string
        }
        ComputedFields: never
        Insert: {
          activity_date: string
          created_at?: string
          id?: string
          kind: string
          logged_by?: string | null
          notes?: string | null
          title: string
          updated_at?: string
          working_group_id: string
        }
        Update: {
          activity_date?: string
          created_at?: string
          id?: string
          kind?: string
          logged_by?: string | null
          notes?: string | null
          title?: string
          updated_at?: string
          working_group_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "working_group_activities_logged_by_fkey"
            columns: ["logged_by"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "working_group_activities_logged_by_fkey"
            columns: ["logged_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "working_group_activities_working_group_id_fkey"
            columns: ["working_group_id"]
            isOneToOne: false
            referencedRelation: "working_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      working_group_members: {
        Row: {
          created_at: string
          id: string
          joined_on: string | null
          member_id: string
          role: string
          working_group_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          joined_on?: string | null
          member_id: string
          role?: string
          working_group_id: string
        }
        Update: {
          created_at?: string
          id?: string
          joined_on?: string | null
          member_id?: string
          role?: string
          working_group_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "working_group_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "working_group_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "working_group_members_working_group_id_fkey"
            columns: ["working_group_id"]
            isOneToOne: false
            referencedRelation: "working_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      working_groups: {
        Row: {
          created_at: string
          founding_statement: string | null
          id: string
          is_active: boolean
          lead_member_id: string | null
          name: string
          remit: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          founding_statement?: string | null
          id?: string
          is_active?: boolean
          lead_member_id?: string | null
          name: string
          remit: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          founding_statement?: string | null
          id?: string
          is_active?: boolean
          lead_member_id?: string | null
          name?: string
          remit?: string
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "working_groups_lead_member_id_fkey"
            columns: ["lead_member_id"]
            isOneToOne: false
            referencedRelation: "calendar_subscription_status"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "working_groups_lead_member_id_fkey"
            columns: ["lead_member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      calendar_subscription_status: {
        Row: {
          fetch_count: number | null
          full_name: string | null
          is_subscribed: boolean | null
          last_fetched_at: string | null
          member_id: string | null
          status: Database["public"]["Enums"]["member_status"] | null
          token_created_at: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_charity_totals: {
        Row: {
          public_feed_start_amount: number | null
          public_feed_start_date: string | null
          total_raised: number | null
        }
        ComputedFields: never
        Insert: {
          public_feed_start_amount?: never
          public_feed_start_date?: string | null
          total_raised?: number | null
        }
        Update: {
          public_feed_start_amount?: never
          public_feed_start_date?: string | null
          total_raised?: number | null
        }
        Relationships: []
      }
      public_charity_year_breakdown: {
        Row: {
          charity_id: string | null
          name: string | null
          website: string | null
          year_total: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_events: {
        Row: {
          adult_price_pence: number | null
          balance_due_date: string | null
          booking_deadline: string | null
          capacity: number | null
          child_price_pence: number | null
          deposit_percent: number | null
          dietary_choices: Json | null
          dress_code: string | null
          end_time: string | null
          event_date: string | null
          event_type: string | null
          fee_cover_enabled: boolean | null
          highlights: Json | null
          hosting_lodges: string[] | null
          id: string | null
          intro_copy: string | null
          menu_items: Json | null
          modules: Json | null
          name: string | null
          og_image_url: string | null
          payment_mode: string | null
          public_title: string | null
          seats_taken: number | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          start_time: string | null
          tagline: string | null
          theme: string | null
          unit_id: string | null
          useful_stuff: Json | null
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          adult_price_pence?: number | null
          balance_due_date?: string | null
          booking_deadline?: string | null
          capacity?: number | null
          child_price_pence?: number | null
          deposit_percent?: number | null
          dietary_choices?: Json | null
          dress_code?: string | null
          end_time?: string | null
          event_date?: string | null
          event_type?: string | null
          fee_cover_enabled?: boolean | null
          highlights?: Json | null
          hosting_lodges?: string[] | null
          id?: string | null
          intro_copy?: string | null
          menu_items?: Json | null
          modules?: Json | null
          name?: string | null
          og_image_url?: string | null
          payment_mode?: string | null
          public_title?: never
          seats_taken?: never
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          start_time?: string | null
          tagline?: string | null
          theme?: string | null
          unit_id?: string | null
          useful_stuff?: Json | null
          venue?: string | null
        }
        Update: {
          adult_price_pence?: number | null
          balance_due_date?: string | null
          booking_deadline?: string | null
          capacity?: number | null
          child_price_pence?: number | null
          deposit_percent?: number | null
          dietary_choices?: Json | null
          dress_code?: string | null
          end_time?: string | null
          event_date?: string | null
          event_type?: string | null
          fee_cover_enabled?: boolean | null
          highlights?: Json | null
          hosting_lodges?: string[] | null
          id?: string | null
          intro_copy?: string | null
          menu_items?: Json | null
          modules?: Json | null
          name?: string | null
          og_image_url?: string | null
          payment_mode?: string | null
          public_title?: never
          seats_taken?: never
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          start_time?: string | null
          tagline?: string | null
          theme?: string | null
          unit_id?: string | null
          useful_stuff?: Json | null
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_accounts_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      public_ladies_festival_promo: {
        Row: {
          event_date: string | null
          name: string | null
        }
        ComputedFields: never
        Insert: {
          event_date?: string | null
          name?: string | null
        }
        Update: {
          event_date?: string | null
          name?: string | null
        }
        Relationships: []
      }
      public_lodge_meetings: {
        Row: {
          description: string | null
          event_date: string | null
          id: string | null
          location: string | null
          title: string | null
          tyling_time: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          event_date?: string | null
          id?: string | null
          location?: string | null
          title?: string | null
          tyling_time?: string | null
        }
        Update: {
          description?: string | null
          event_date?: string | null
          id?: string | null
          location?: string | null
          title?: string | null
          tyling_time?: string | null
        }
        Relationships: []
      }
      public_loi_schedule: {
        Row: {
          description: string | null
          event_date: string | null
          id: string | null
          time_from: string | null
          time_to: string | null
          title: string | null
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          event_date?: string | null
          id?: string | null
          time_from?: string | null
          time_to?: string | null
          title?: string | null
          venue?: string | null
        }
        Update: {
          description?: string | null
          event_date?: string | null
          id?: string | null
          time_from?: string | null
          time_to?: string | null
          title?: string | null
          venue?: string | null
        }
        Relationships: []
      }
      public_officers_nights: {
        Row: {
          officer_night_date: string | null
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          officer_night_date?: string | null
          venue?: never
        }
        Update: {
          officer_night_date?: string | null
          venue?: never
        }
        Relationships: []
      }
      working_group_report_items: {
        Row: {
          detail: string | null
          item_date: string | null
          item_type: string | null
          title: string | null
          working_group_id: string | null
          working_group_name: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      add_manual_enquiry: {
        Args: {
          _channel: string
          _email: string
          _full_name: string
          _message: string
          _phone: string
          _received_on: string
          _request_id: string
        }
        Returns: string
      }
      approve_unlock_treasurer_period: {
        Args: { _period_id: string }
        Returns: undefined
      }
      booking_name_member_suspect: {
        Args: { _first: string; _last: string; _unit?: string }
        Returns: string
      }
      booking_seat_count: {
        Args: { _details: Json; _line_items: Json }
        Returns: number
      }
      can_access_almoner: { Args: { _user_id: string }; Returns: boolean }
      can_edit_almoner: { Args: { _user_id: string }; Returns: boolean }
      can_edit_charity: { Args: { _user: string }; Returns: boolean }
      can_edit_lodge_fees: { Args: { _uid: string }; Returns: boolean }
      can_edit_member_development: {
        Args: { _editor: string; _member: string }
        Returns: boolean
      }
      can_edit_member_ritual: {
        Args: { _editor: string; _member: string }
        Returns: boolean
      }
      can_edit_newsletter: { Args: { _user: string }; Returns: boolean }
      can_edit_province_emails: { Args: { _user: string }; Returns: boolean }
      can_edit_unit_setup: { Args: { _user: string }; Returns: boolean }
      can_manage_diary: { Args: { _uid: string }; Returns: boolean }
      can_manage_meeting_minutes: { Args: { _user: string }; Returns: boolean }
      can_manage_public_events: { Args: { _uid: string }; Returns: boolean }
      can_manage_secretary_returns: {
        Args: { _user: string }
        Returns: boolean
      }
      can_manage_socials: { Args: { _user: string }; Returns: boolean }
      can_manage_visits: { Args: { _user: string }; Returns: boolean }
      can_read_event_content: { Args: { _uid: string }; Returns: boolean }
      can_view_almoner: { Args: { _user_id: string }; Returns: boolean }
      can_view_charity: { Args: { _user: string }; Returns: boolean }
      can_view_return_documents: { Args: { _user: string }; Returns: boolean }
      can_view_skills_matrix: { Args: { _user: string }; Returns: boolean }
      can_view_unit_setup: { Args: { _user: string }; Returns: boolean }
      can_view_year_audit: { Args: { _user: string }; Returns: boolean }
      can_write_event_content: { Args: { _uid: string }; Returns: boolean }
      check_and_book_seats: {
        Args: { _event_key: string; _meeting_id: string; _seats: number }
        Returns: string
      }
      convert_enquiry_to_candidate: {
        Args: { _enquiry_id: string; _link_existing?: boolean }
        Returns: string
      }
      current_lodge_year: { Args: Record<PropertyKey, never>; Returns: number }
      current_office_label: { Args: { _user_id: string }; Returns: string }
      current_officer_holder: {
        Args: { _at?: string; _position_key: string; _unit?: string }
        Returns: string
      }
      current_officer_year: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      current_unit_id: { Args: Record<PropertyKey, never>; Returns: string }
      current_user_degree_level: { Args: { _user_id: string }; Returns: number }
      degree_level: {
        Args: { _d: Database["public"]["Enums"]["masonic_degree"] }
        Returns: number
      }
      delete_representative_position: { Args: { _key: string }; Returns: Json }
      diary_add_meeting: {
        Args: {
          _date: string
          _notes?: string
          _series_id?: string
          _type: Database["public"]["Enums"]["festive_meeting_type"]
        }
        Returns: string
      }
      diary_cancel_meeting: {
        Args: { _meeting_id: string; _reason?: string }
        Returns: undefined
      }
      diary_delete_meeting: {
        Args: { _meeting_id: string }
        Returns: undefined
      }
      diary_move_meeting: {
        Args: { _meeting_id: string; _new_date: string }
        Returns: undefined
      }
      diary_restore_meeting: {
        Args: { _meeting_id: string }
        Returns: undefined
      }
      dues_calculate_amount: {
        Args: { _lodge_year: number; _member_id: string }
        Returns: Json
      }
      duplicate_event_content: {
        Args: { _dst: string; _src: string }
        Returns: undefined
      }
      effective_initiation_date: {
        Args: { _member_id: string }
        Returns: string
      }
      event_booking_holds_seat: {
        Args: { _created: string; _method: string; _status: string }
        Returns: boolean
      }
      event_capacity_summary: {
        Args: { _meeting_id: string }
        Returns: {
          capacity: number
          taken: number
          waitlisted_seats: number
        }[]
      }
      get_admin_profiles: { Args: Record<PropertyKey, never>; Returns: Json[] }
      get_almoner_raffle_collections: {
        Args: Record<PropertyKey, never>
        Returns: {
          allocated: number
          collection_date: string
          event_title: string
          id: string
          net_amount: number
          notes: string
        }[]
      }
      get_annual_return_members: {
        Args: Record<PropertyKey, never>
        Returns: {
          date_of_birth: string
          first_name: string
          full_name: string
          id: string
          last_name: string
          status: Database["public"]["Enums"]["member_status"]
          status_changed_at: string
        }[]
      }
      get_attachable_accounts: {
        Args: Record<PropertyKey, never>
        Returns: {
          approval_id: string
          certified_at: string
          masonic_year: number
        }[]
      }
      get_directory_contact_info: {
        Args: { _ids: string[] }
        Returns: {
          address_line1: string
          address_line2: string
          address_line3: string
          county: string
          id: string
          phone: string
          postcode: string
          town: string
        }[]
      }
      get_join_us_costs: {
        Args: { _unit?: string }
        Returns: {
          annual_dues_pence: number
          dining_price_pence: number
          ugle_fee_pence: number
        }[]
      }
      get_lodge_contact_settings: {
        Args: { _unit_id?: string }
        Returns: {
          guide_url: string
          membership_cc_email: string
          secretary_email: string
          updated_at: string
        }[]
      }
      get_lodge_fee_settings: {
        Args: { _unit_id?: string }
        Returns: {
          pgl_registration_fee_pence: number
          ugle_registration_fee_pence: number
          under_25_discount_percent: number
          updated_at: string
          updated_by_name: string
        }[]
      }
      get_lodge_health_aggregates: {
        Args: { _lodge_year: number }
        Returns: Json
      }
      get_lodge_identity: { Args: { _unit?: string }; Returns: Json }
      get_meeting_pattern: { Args: { _unit?: string }; Returns: Json }
      get_member_offices_held: {
        Args: { _member: string }
        Returns: {
          first_year: number
          from_date: string
          is_current: boolean
          is_upcoming: boolean
          label: string
          last_year: number
          position_key: string
          to_date: string
        }[]
      }
      get_members_last_sign_in: {
        Args: Record<PropertyKey, never>
        Returns: {
          last_sign_in_at: string
          user_id: string
        }[]
      }
      get_my_bookable_items: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_pending_unlock_approvals: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          label: string
          needs_secretary: boolean
          needs_treasurer: boolean
          unlock_reason: string
          unlock_requested_at: string
        }[]
      }
      get_my_pending_year_reviews: {
        Args: Record<PropertyKey, never>
        Returns: {
          approval_id: string
          masonic_year: number
          officer_role: string
          round_number: number
          submitted_at: string
        }[]
      }
      get_newsletter_subscriber_counts: {
        Args: { _unit_id?: string }
        Returns: {
          confirmed_active: number
          pending_confirmation: number
        }[]
      }
      get_next_public_meeting: {
        Args: Record<PropertyKey, never>
        Returns: {
          ceremony: string
          meeting_date: string
        }[]
      }
      get_officers_public: {
        Args: { _unit?: string; _year?: number }
        Returns: {
          first_name: string
          grand_rank: string
          is_past_master: boolean
          last_name: string
          middle_name: string
          position_key: string
          post_nominals: string
          provincial_rank: string
          title: string
        }[]
      }
      get_officers_public_year: { Args: { _unit?: string }; Returns: number }
      get_profiles_pii: {
        Args: { _ids: string[] }
        Returns: {
          address_line1: string
          address_line2: string
          address_line3: string
          county: string
          date_of_birth: string
          dietary_requirements: string
          id: string
          mmh_number: string
          phone: string
          postcode: string
          rose_croix_number: string
          town: string
          ugle_reg_number: string
        }[]
      }
      get_public_booking_details: { Args: { _unit?: string }; Returns: Json }
      get_public_lodge_figures: { Args: { _unit?: string }; Returns: Json }
      get_public_unit_profile: { Args: { _unit?: string }; Returns: Json }
      get_published_meeting_for_event: {
        Args: { _event_key: string }
        Returns: {
          event_key: string
          id: string
        }[]
      }
      get_summons_dining_contacts: {
        Args: { _ids: string[] }
        Returns: {
          dining_enquiry_email: string
          id: string
        }[]
      }
      get_unclaimed_member_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      get_unit_setup: { Args: Record<PropertyKey, never>; Returns: Json }
      get_upcoming_public_meetings: {
        Args: Record<PropertyKey, never>
        Returns: {
          ceremony: string
          meeting_date: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      installation_rule_date: {
        Args: { _unit?: string; _year: number }
        Returns: string
      }
      is_active_member: { Args: { _user_id: string }; Returns: boolean }
      is_current_officer: {
        Args: { _position_key: string; _user_id: string }
        Returns: boolean
      }
      is_current_wm_or_ipm: { Args: { _user_id: string }; Returns: boolean }
      is_event_key_archived: { Args: { _event_key: string }; Returns: boolean }
      is_event_published: { Args: { _event_id: string }; Returns: boolean }
      is_lodge_secretary: { Args: { _user: string }; Returns: boolean }
      is_period_locked: { Args: { p_period_id: string }; Returns: boolean }
      is_representative_position: { Args: { _key: string }; Returns: boolean }
      is_working_group_lead: {
        Args: { _group: string; _user: string }
        Returns: boolean
      }
      is_working_group_member: {
        Args: { _group: string; _user: string }
        Returns: boolean
      }
      is_working_group_member_by_slug: {
        Args: { _slug: string; _user: string }
        Returns: boolean
      }
      last_engagement_date: { Args: { _member: string }; Returns: string }
      link_bank_row_to_lines: {
        Args: { p_bank_txn_id: string; p_line_ids: string[] }
        Returns: undefined
      }
      link_booking_journal_entry: {
        Args: { _booking_id: string; _entry_id: string }
        Returns: undefined
      }
      lock_treasurer_period: {
        Args: { _period_id: string }
        Returns: undefined
      }
      lodge_skills_matrix: {
        Args: Record<PropertyKey, never>
        Returns: {
          degree: string
          first_name: string
          full_name: string
          last_name: string
          level: string
          member_id: string
          piece: string
          preferred_name: string
          ritual_group: string
        }[]
      }
      lodge_social_guest_emails: {
        Args: { _social_id: string }
        Returns: string[]
      }
      meeting_dependencies: { Args: { _meeting_id: string }; Returns: Json }
      member_unit_id: { Args: { _user: string }; Returns: string }
      my_unit: { Args: Record<PropertyKey, never>; Returns: string }
      officer_appointment_effective: {
        Args: {
          _appointed_on: string
          _is_progressive: boolean
          _lodge_year: number
        }
        Returns: string
      }
      officer_lookup_unit: { Args: { _unit?: string }; Returns: string }
      officer_signatures_enabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      officer_year_at: { Args: { _at: string }; Returns: number }
      officer_year_start: { Args: { _year: number }; Returns: string }
      post_subscription_accrual: {
        Args: { _period_id: string; _year: number }
        Returns: string
      }
      post_year_close: {
        Args: { _expected_net: number; _year: number }
        Returns: string
      }
      promote_next_waitlisted: {
        Args: { _event_key: string; _freed_seats: number; _meeting_id: string }
        Returns: string
      }
      promote_waitlisted_by_id: {
        Args: { _booking_id: string }
        Returns: boolean
      }
      record_accounts_sent: {
        Args: { _approval_id: string; _summons_id: string }
        Returns: undefined
      }
      record_certified_pack: {
        Args: { _approval_id: string; _path: string }
        Returns: undefined
      }
      refresh_charity_public_feed_metrics: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_visitor_last_seen: {
        Args: { _contact_id: string }
        Returns: undefined
      }
      regenerate_my_calendar_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      request_unlock_treasurer_period: {
        Args: { _period_id: string; _reason: string }
        Returns: undefined
      }
      save_unit_setup: { Args: { _key: string; _value: Json }; Returns: Json }
      save_year_remarks: {
        Args: { _remarks: string; _year: number }
        Returns: undefined
      }
      seed_event_system_budget_lines: {
        Args: { _event_id: string }
        Returns: undefined
      }
      set_member_status: {
        Args: {
          _member: string
          _status: Database["public"]["Enums"]["member_status"]
        }
        Returns: undefined
      }
      set_member_ugle_reg_number: {
        Args: { _member: string; _value: string }
        Returns: undefined
      }
      submit_year_for_audit: { Args: { _year: number }; Returns: string }
      subscription_accrual_preview: {
        Args: { _year: number }
        Returns: {
          amount_pence: number
          dob_missing: boolean
          exempt_reason: string
          full_name: string
          member_id: string
          under_25: boolean
        }[]
      }
      subscription_exempt_member_ids: {
        Args: { _year: number }
        Returns: string[]
      }
      swap_member_signature: {
        Args: { _actor: string; _row: Json }
        Returns: string
      }
      unlink_bank_row: { Args: { p_bank_txn_id: string }; Returns: undefined }
      update_lodge_contact_settings: {
        Args: {
          _guide_url: string
          _membership_cc_email: string
          _secretary_email: string
          _unit_id?: string
        }
        Returns: undefined
      }
      update_lodge_fee_settings: {
        Args: {
          _discount_percent: number
          _pgl_pence: number
          _ugle_pence: number
          _unit_id?: string
        }
        Returns: undefined
      }
      year_audit_snapshot: { Args: { _year: number }; Returns: Json }
      year_audit_snapshot_base: { Args: { _year: number }; Returns: Json }
      year_live_snapshot: { Args: { _year: number }; Returns: Json }
    }
    Enums: {
      almoner_report_status: "draft" | "final"
      app_role:
        | "member"
        | "admin"
        | "secretary"
        | "worshipful_master"
        | "director_of_ceremonies"
        | "assistant_secretary"
        | "almoner"
        | "charity_steward"
      attendance_source: "manual" | "booking"
      candidate_referral_source:
        | "website"
        | "member"
        | "province"
        | "event"
        | "social_media"
      candidate_stage:
        | "enquiry"
        | "information_provided"
        | "face_to_face"
        | "form_p"
        | "interviewed"
        | "read_in_lodge"
        | "initiated"
        | "withdrawn"
      charity_authorised_by: "wm" | "treasurer" | "both"
      charity_collection_type:
        | "charity_column"
        | "raffle"
        | "ad_hoc"
        | "relief_chest"
        | "other"
      charity_payment_method: "cheque" | "bacs" | "cash" | "online"
      doc_category:
        | "summons"
        | "meeting_minutes"
        | "committee_minutes"
        | "committee_agendas"
        | "media_files"
        | "ritual"
        | "other"
        | "newsletter"
        | "learning_development"
        | "returns"
      festive_attendance_status:
        | "booked"
        | "attended"
        | "no_show"
        | "cancelled_refunded"
        | "apologies"
      festive_meeting_type:
        | "regular"
        | "installation"
        | "emergency"
        | "dispensation"
      festive_payment_method:
        | "stripe"
        | "paid_on_night_cash"
        | "paid_on_night_card"
        | "complimentary"
        | "unknown"
        | "bank_transfer"
      masonic_degree:
        | "entered_apprentice"
        | "fellow_craft"
        | "master_mason"
        | "installed_master"
      meeting_minutes_status: "draft" | "approved"
      meeting_minutes_type: "regular" | "committee"
      meeting_status: "draft" | "published" | "completed"
      member_status:
        | "pending"
        | "active"
        | "suspended"
        | "year_out"
        | "resigned"
        | "excluded"
        | "deceased"
      progression_readiness: "ready" | "needs_experience" | "non_progressive"
      ritual_doc_type: "text" | "audio" | "video"
      secretary_return_status: "draft" | "submitted" | "acknowledged"
      secretary_return_type:
        | "form_p"
        | "lp_a5_certificate"
        | "candidate_letter"
        | "clearance_letter"
        | "change_of_status"
        | "installation_return"
        | "provincial_return"
        | "other"
      summons_status: "draft" | "finalised" | "sent"
      welfare_contact_nature:
        | "routine"
        | "illness"
        | "bereavement"
        | "financial"
        | "mental_health"
        | "hospitalisation"
        | "other"
      welfare_contact_type:
        | "in_person"
        | "phone"
        | "card"
        | "email"
        | "lodge_visit"
        | "none"
      welfare_status_level: "green" | "amber" | "red"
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
      almoner_report_status: ["draft", "final"],
      app_role: [
        "member",
        "admin",
        "secretary",
        "worshipful_master",
        "director_of_ceremonies",
        "assistant_secretary",
        "almoner",
        "charity_steward",
      ],
      attendance_source: ["manual", "booking"],
      candidate_referral_source: [
        "website",
        "member",
        "province",
        "event",
        "social_media",
      ],
      candidate_stage: [
        "enquiry",
        "information_provided",
        "face_to_face",
        "form_p",
        "interviewed",
        "read_in_lodge",
        "initiated",
        "withdrawn",
      ],
      charity_authorised_by: ["wm", "treasurer", "both"],
      charity_collection_type: [
        "charity_column",
        "raffle",
        "ad_hoc",
        "relief_chest",
        "other",
      ],
      charity_payment_method: ["cheque", "bacs", "cash", "online"],
      doc_category: [
        "summons",
        "meeting_minutes",
        "committee_minutes",
        "committee_agendas",
        "media_files",
        "ritual",
        "other",
        "newsletter",
        "learning_development",
        "returns",
      ],
      festive_attendance_status: [
        "booked",
        "attended",
        "no_show",
        "cancelled_refunded",
        "apologies",
      ],
      festive_meeting_type: [
        "regular",
        "installation",
        "emergency",
        "dispensation",
      ],
      festive_payment_method: [
        "stripe",
        "paid_on_night_cash",
        "paid_on_night_card",
        "complimentary",
        "unknown",
        "bank_transfer",
      ],
      masonic_degree: [
        "entered_apprentice",
        "fellow_craft",
        "master_mason",
        "installed_master",
      ],
      meeting_minutes_status: ["draft", "approved"],
      meeting_minutes_type: ["regular", "committee"],
      meeting_status: ["draft", "published", "completed"],
      member_status: [
        "pending",
        "active",
        "suspended",
        "year_out",
        "resigned",
        "excluded",
        "deceased",
      ],
      progression_readiness: ["ready", "needs_experience", "non_progressive"],
      ritual_doc_type: ["text", "audio", "video"],
      secretary_return_status: ["draft", "submitted", "acknowledged"],
      secretary_return_type: [
        "form_p",
        "lp_a5_certificate",
        "candidate_letter",
        "clearance_letter",
        "change_of_status",
        "installation_return",
        "provincial_return",
        "other",
      ],
      summons_status: ["draft", "finalised", "sent"],
      welfare_contact_nature: [
        "routine",
        "illness",
        "bereavement",
        "financial",
        "mental_health",
        "hospitalisation",
        "other",
      ],
      welfare_contact_type: [
        "in_person",
        "phone",
        "card",
        "email",
        "lodge_visit",
        "none",
      ],
      welfare_status_level: ["green", "amber", "red"],
    },
  },
} as const
