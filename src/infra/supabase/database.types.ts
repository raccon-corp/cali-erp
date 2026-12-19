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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          description: string | null
          entity: string
          entity_id: string | null
          id: string
          metadata: Json | null
          module: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          description?: string | null
          entity: string
          entity_id?: string | null
          id?: string
          metadata?: Json | null
          module: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          description?: string | null
          entity?: string
          entity_id?: string | null
          id?: string
          metadata?: Json | null
          module?: string
          user_id?: string | null
        }
        Relationships: []
      }
      cash_session_movements: {
        Row: {
          amount: number
          cash_session_id: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          payment_method_id: string | null
          sale_id: string | null
          type: Database["public"]["Enums"]["cash_movement_type"]
        }
        ComputedFields: never
        Insert: {
          amount: number
          cash_session_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          payment_method_id?: string | null
          sale_id?: string | null
          type: Database["public"]["Enums"]["cash_movement_type"]
        }
        Update: {
          amount?: number
          cash_session_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          payment_method_id?: string | null
          sale_id?: string | null
          type?: Database["public"]["Enums"]["cash_movement_type"]
        }
        Relationships: [
          {
            foreignKeyName: "cash_session_movements_cash_session_id_fkey"
            columns: ["cash_session_id"]
            isOneToOne: false
            referencedRelation: "cash_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_session_movements_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_sessions: {
        Row: {
          account_id: string | null
          closed_at: string | null
          closed_by: string | null
          closing_amount: number
          code: string
          created_at: string
          difference: number
          expected_amount: number
          id: string
          location_id: string | null
          notes: string | null
          opened_at: string
          opened_by: string | null
          opening_amount: number
          status: Database["public"]["Enums"]["cash_session_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          closed_at?: string | null
          closed_by?: string | null
          closing_amount?: number
          code: string
          created_at?: string
          difference?: number
          expected_amount?: number
          id?: string
          location_id?: string | null
          notes?: string | null
          opened_at?: string
          opened_by?: string | null
          opening_amount?: number
          status?: Database["public"]["Enums"]["cash_session_status"]
          updated_at?: string
        }
        Update: {
          account_id?: string | null
          closed_at?: string | null
          closed_by?: string | null
          closing_amount?: number
          code?: string
          created_at?: string
          difference?: number
          expected_amount?: number
          id?: string
          location_id?: string | null
          notes?: string | null
          opened_at?: string
          opened_by?: string | null
          opening_amount?: number
          status?: Database["public"]["Enums"]["cash_session_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_sessions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_sessions_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      company_settings: {
        Row: {
          city: string | null
          complement: string | null
          default_discount_limit_percent: number
          district: string | null
          document: string | null
          email: string | null
          fine_percent: number
          fiscal_environment: string | null
          fiscal_provider: string | null
          fiscal_regime: string | null
          grace_days: number
          id: boolean
          interest_percent_month: number
          legal_name: string | null
          logo_url: string | null
          municipal_registration: string | null
          nfce_series: string | null
          nfe_series: string | null
          phone: string | null
          state: string | null
          state_registration: string | null
          street: string | null
          street_number: string | null
          trade_name: string | null
          updated_at: string
          updated_by: string | null
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          complement?: string | null
          default_discount_limit_percent?: number
          district?: string | null
          document?: string | null
          email?: string | null
          fine_percent?: number
          fiscal_environment?: string | null
          fiscal_provider?: string | null
          fiscal_regime?: string | null
          grace_days?: number
          id?: boolean
          interest_percent_month?: number
          legal_name?: string | null
          logo_url?: string | null
          municipal_registration?: string | null
          nfce_series?: string | null
          nfe_series?: string | null
          phone?: string | null
          state?: string | null
          state_registration?: string | null
          street?: string | null
          street_number?: string | null
          trade_name?: string | null
          updated_at?: string
          updated_by?: string | null
          zip_code?: string | null
        }
        Update: {
          city?: string | null
          complement?: string | null
          default_discount_limit_percent?: number
          district?: string | null
          document?: string | null
          email?: string | null
          fine_percent?: number
          fiscal_environment?: string | null
          fiscal_provider?: string | null
          fiscal_regime?: string | null
          grace_days?: number
          id?: boolean
          interest_percent_month?: number
          legal_name?: string | null
          logo_url?: string | null
          municipal_registration?: string | null
          nfce_series?: string | null
          nfe_series?: string | null
          phone?: string | null
          state?: string | null
          state_registration?: string | null
          street?: string | null
          street_number?: string | null
          trade_name?: string | null
          updated_at?: string
          updated_by?: string | null
          zip_code?: string | null
        }
        Relationships: []
      }
      customer_notes: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string
          id: string
          note: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id: string
          id?: string
          note: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string
          id?: string
          note?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_notes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_segment_members: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          segment_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          segment_id: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          segment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_segment_members_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_segment_members_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "customer_segments"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_segments: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          birth_date: string | null
          city: string | null
          code: string
          complement: string | null
          created_at: string
          district: string | null
          document: string | null
          email: string | null
          id: string
          is_active: boolean
          mobile: string | null
          name: string
          notes: string | null
          phone: string | null
          state: string | null
          street: string | null
          street_number: string | null
          trade_name: string | null
          type: Database["public"]["Enums"]["customer_type"]
          updated_at: string
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          city?: string | null
          code: string
          complement?: string | null
          created_at?: string
          district?: string | null
          document?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          mobile?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          state?: string | null
          street?: string | null
          street_number?: string | null
          trade_name?: string | null
          type?: Database["public"]["Enums"]["customer_type"]
          updated_at?: string
          zip_code?: string | null
        }
        Update: {
          birth_date?: string | null
          city?: string | null
          code?: string
          complement?: string | null
          created_at?: string
          district?: string | null
          document?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          mobile?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          state?: string | null
          street?: string | null
          street_number?: string | null
          trade_name?: string | null
          type?: Database["public"]["Enums"]["customer_type"]
          updated_at?: string
          zip_code?: string | null
        }
        Relationships: []
      }
      financial_accounts: {
        Row: {
          account_number: string | null
          agency: string | null
          bank: string | null
          created_at: string
          id: string
          is_active: boolean
          kind: Database["public"]["Enums"]["financial_account_kind"]
          name: string
          opening_balance: number
          pix_key: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          agency?: string | null
          bank?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          kind?: Database["public"]["Enums"]["financial_account_kind"]
          name: string
          opening_balance?: number
          pix_key?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          account_number?: string | null
          agency?: string | null
          bank?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          kind?: Database["public"]["Enums"]["financial_account_kind"]
          name?: string
          opening_balance?: number
          pix_key?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      financial_categories: {
        Row: {
          created_at: string
          group: Database["public"]["Enums"]["financial_category_group"]
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group?: Database["public"]["Enums"]["financial_category_group"]
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          group?: Database["public"]["Enums"]["financial_category_group"]
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      financial_transactions: {
        Row: {
          account_id: string
          amount: number
          category_id: string | null
          competence_date: string | null
          created_at: string
          created_by: string | null
          description: string | null
          direction: Database["public"]["Enums"]["financial_direction"]
          id: string
          origin: Database["public"]["Enums"]["financial_origin"]
          origin_id: string | null
          related_transaction_id: string | null
          settled_at: string
          transfer_group_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          category_id?: string | null
          competence_date?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          direction: Database["public"]["Enums"]["financial_direction"]
          id?: string
          origin?: Database["public"]["Enums"]["financial_origin"]
          origin_id?: string | null
          related_transaction_id?: string | null
          settled_at?: string
          transfer_group_id?: string | null
        }
        Update: {
          account_id?: string
          amount?: number
          category_id?: string | null
          competence_date?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          direction?: Database["public"]["Enums"]["financial_direction"]
          id?: string
          origin?: Database["public"]["Enums"]["financial_origin"]
          origin_id?: string | null
          related_transaction_id?: string | null
          settled_at?: string
          transfer_group_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_related_transaction_id_fkey"
            columns: ["related_transaction_id"]
            isOneToOne: false
            referencedRelation: "financial_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_count_entries: {
        Row: {
          count_id: string
          counted_at: string
          counted_by: string | null
          id: string
          notes: string | null
          quantity: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          count_id: string
          counted_at?: string
          counted_by?: string | null
          id?: string
          notes?: string | null
          quantity: number
          variant_id: string
        }
        Update: {
          count_id?: string
          counted_at?: string
          counted_by?: string | null
          id?: string
          notes?: string | null
          quantity?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_count_entries_count_id_fkey"
            columns: ["count_id"]
            isOneToOne: false
            referencedRelation: "inventory_counts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_entries_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_count_items: {
        Row: {
          count_id: string
          counted_at: string | null
          counted_by: string | null
          counted_quantity: number | null
          divergence: number | null
          expected_quantity: number
          id: string
          notes: string | null
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          count_id: string
          counted_at?: string | null
          counted_by?: string | null
          counted_quantity?: number | null
          divergence?: number | null
          expected_quantity?: number
          id?: string
          notes?: string | null
          variant_id: string
        }
        Update: {
          count_id?: string
          counted_at?: string | null
          counted_by?: string | null
          counted_quantity?: number | null
          divergence?: number | null
          expected_quantity?: number
          id?: string
          notes?: string | null
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_count_items_count_id_fkey"
            columns: ["count_id"]
            isOneToOne: false
            referencedRelation: "inventory_counts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_counts: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          blind_count: boolean
          code: string
          completed_at: string | null
          created_at: string
          created_by: string | null
          id: string
          location_id: string | null
          notes: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["inventory_count_status"]
          type: Database["public"]["Enums"]["inventory_count_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          blind_count?: boolean
          code: string
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          location_id?: string | null
          notes?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["inventory_count_status"]
          type?: Database["public"]["Enums"]["inventory_count_type"]
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          blind_count?: boolean
          code?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          location_id?: string | null
          notes?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["inventory_count_status"]
          type?: Database["public"]["Enums"]["inventory_count_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_counts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      kit_items: {
        Row: {
          created_at: string
          id: string
          kit_id: string
          quantity: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kit_id: string
          quantity: number
          variant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kit_id?: string
          quantity?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kit_items_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "kits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kit_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      kit_price_history: {
        Row: {
          changed_by: string | null
          created_at: string
          effective_at: string
          id: string
          kit_id: string
          margin_percent: number
          markup_percent: number
          min_price: number
          sale_price: number
          total_cost: number
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          effective_at?: string
          id?: string
          kit_id: string
          margin_percent?: number
          markup_percent?: number
          min_price?: number
          sale_price?: number
          total_cost?: number
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          effective_at?: string
          id?: string
          kit_id?: string
          margin_percent?: number
          markup_percent?: number
          min_price?: number
          sale_price?: number
          total_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "kit_price_history_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "kits"
            referencedColumns: ["id"]
          },
        ]
      }
      kits: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          description: string | null
          desired_margin_percent: number
          id: string
          is_active: boolean
          markup_percent: number
          min_price: number
          name: string
          pricing_mode: Database["public"]["Enums"]["pricing_mode"]
          sale_price: number
          total_cost: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          desired_margin_percent?: number
          id?: string
          is_active?: boolean
          markup_percent?: number
          min_price?: number
          name: string
          pricing_mode?: Database["public"]["Enums"]["pricing_mode"]
          sale_price?: number
          total_cost?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          desired_margin_percent?: number
          id?: string
          is_active?: boolean
          markup_percent?: number
          min_price?: number
          name?: string
          pricing_mode?: Database["public"]["Enums"]["pricing_mode"]
          sale_price?: number
          total_cost?: number
          updated_at?: string
        }
        Relationships: []
      }
      number_sequences: {
        Row: {
          created_at: string
          current_value: number
          entity: string
          id: string
          prefix: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_value?: number
          entity: string
          id?: string
          prefix?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_value?: number
          entity?: string
          id?: string
          prefix?: string
          updated_at?: string
        }
        Relationships: []
      }
      payable_installments: {
        Row: {
          amount: number
          created_at: string
          due_date: string
          id: string
          number: number
          paid_amount: number
          paid_at: string | null
          payable_id: string
          status: Database["public"]["Enums"]["financial_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          due_date: string
          id?: string
          number: number
          paid_amount?: number
          paid_at?: string | null
          payable_id: string
          status?: Database["public"]["Enums"]["financial_status"]
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string
          id?: string
          number?: number
          paid_amount?: number
          paid_at?: string | null
          payable_id?: string
          status?: Database["public"]["Enums"]["financial_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payable_installments_payable_id_fkey"
            columns: ["payable_id"]
            isOneToOne: false
            referencedRelation: "payables"
            referencedColumns: ["id"]
          },
        ]
      }
      payable_payments: {
        Row: {
          account_id: string | null
          amount: number
          created_at: string
          created_by: string | null
          discount_amount: number
          fine_amount: number
          id: string
          installment_id: string | null
          interest_amount: number
          notes: string | null
          paid_at: string
          payable_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          fine_amount?: number
          id?: string
          installment_id?: string | null
          interest_amount?: number
          notes?: string | null
          paid_at?: string
          payable_id: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          fine_amount?: number
          id?: string
          installment_id?: string | null
          interest_amount?: number
          notes?: string | null
          paid_at?: string
          payable_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payable_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payable_payments_installment_id_fkey"
            columns: ["installment_id"]
            isOneToOne: false
            referencedRelation: "payable_installments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payable_payments_payable_id_fkey"
            columns: ["payable_id"]
            isOneToOne: false
            referencedRelation: "payables"
            referencedColumns: ["id"]
          },
        ]
      }
      payables: {
        Row: {
          cancelled_at: string | null
          category_id: string | null
          code: string
          competence_date: string | null
          created_at: string
          created_by: string | null
          description: string | null
          document_date: string | null
          id: string
          notes: string | null
          origin: Database["public"]["Enums"]["payable_origin"]
          origin_id: string | null
          paid_amount: number
          status: Database["public"]["Enums"]["financial_status"]
          supplier_id: string | null
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          category_id?: string | null
          code: string
          competence_date?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          document_date?: string | null
          id?: string
          notes?: string | null
          origin?: Database["public"]["Enums"]["payable_origin"]
          origin_id?: string | null
          paid_amount?: number
          status?: Database["public"]["Enums"]["financial_status"]
          supplier_id?: string | null
          total_amount: number
          updated_at?: string
        }
        Update: {
          cancelled_at?: string | null
          category_id?: string | null
          code?: string
          competence_date?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          document_date?: string | null
          id?: string
          notes?: string | null
          origin?: Database["public"]["Enums"]["payable_origin"]
          origin_id?: string | null
          paid_amount?: number
          status?: Database["public"]["Enums"]["financial_status"]
          supplier_id?: string | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payables_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payables_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_method_fee_tiers: {
        Row: {
          created_at: string
          fee_percent: number
          id: string
          max_installments: number | null
          min_installments: number
          payment_method_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fee_percent?: number
          id?: string
          max_installments?: number | null
          min_installments?: number
          payment_method_id: string
        }
        Update: {
          created_at?: string
          fee_percent?: number
          id?: string
          max_installments?: number | null
          min_installments?: number
          payment_method_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_method_fee_tiers_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          created_at: string
          fee_percent: number
          id: string
          is_active: boolean
          kind: Database["public"]["Enums"]["payment_method_kind"]
          max_installments: number
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fee_percent?: number
          id?: string
          is_active?: boolean
          kind?: Database["public"]["Enums"]["payment_method_kind"]
          max_installments?: number
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          fee_percent?: number
          id?: string
          is_active?: boolean
          kind?: Database["public"]["Enums"]["payment_method_kind"]
          max_installments?: number
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      price_adjustment_items: {
        Row: {
          adjustment_id: string
          id: string
          new_min_price: number
          new_sale_price: number
          old_min_price: number
          old_sale_price: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          adjustment_id: string
          id?: string
          new_min_price: number
          new_sale_price: number
          old_min_price: number
          old_sale_price: number
          variant_id: string
        }
        Update: {
          adjustment_id?: string
          id?: string
          new_min_price?: number
          new_sale_price?: number
          old_min_price?: number
          old_sale_price?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_adjustment_items_adjustment_id_fkey"
            columns: ["adjustment_id"]
            isOneToOne: false
            referencedRelation: "price_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_adjustment_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      price_adjustments: {
        Row: {
          applied_by: string
          calculation_mode: Database["public"]["Enums"]["price_adjustment_calculation"]
          category_id: string | null
          created_at: string
          description: string
          discount_type: Database["public"]["Enums"]["discount_type"]
          id: string
          reason: string | null
          scope: string
          value: number
        }
        ComputedFields: never
        Insert: {
          applied_by: string
          calculation_mode?: Database["public"]["Enums"]["price_adjustment_calculation"]
          category_id?: string | null
          created_at?: string
          description: string
          discount_type?: Database["public"]["Enums"]["discount_type"]
          id?: string
          reason?: string | null
          scope?: string
          value: number
        }
        Update: {
          applied_by?: string
          calculation_mode?: Database["public"]["Enums"]["price_adjustment_calculation"]
          category_id?: string | null
          created_at?: string
          description?: string
          discount_type?: Database["public"]["Enums"]["discount_type"]
          id?: string
          reason?: string | null
          scope?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "price_adjustments_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_settings: {
        Row: {
          id: boolean
          min_margin_percent: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          min_margin_percent?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: boolean
          min_margin_percent?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          created_at: string
          id: string
          is_primary: boolean
          product_id: string
          sort_order: number
          storage_path: string
          url: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_primary?: boolean
          product_id: string
          sort_order?: number
          storage_path: string
          url?: string | null
          variant_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_primary?: boolean
          product_id?: string
          sort_order?: number
          storage_path?: string
          url?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_price_history: {
        Row: {
          additional_cost: number
          changed_by: string | null
          created_at: string
          effective_at: string
          id: string
          margin_percent: number
          markup_percent: number
          min_price: number
          price_adjustment_id: string | null
          pricing_mode: Database["public"]["Enums"]["pricing_mode"]
          purchase_cost: number
          sale_price: number
          source: string
          suggested_price: number
          tax_rate: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          additional_cost?: number
          changed_by?: string | null
          created_at?: string
          effective_at?: string
          id?: string
          margin_percent?: number
          markup_percent?: number
          min_price?: number
          price_adjustment_id?: string | null
          pricing_mode?: Database["public"]["Enums"]["pricing_mode"]
          purchase_cost?: number
          sale_price?: number
          source?: string
          suggested_price?: number
          tax_rate?: number
          variant_id: string
        }
        Update: {
          additional_cost?: number
          changed_by?: string | null
          created_at?: string
          effective_at?: string
          id?: string
          margin_percent?: number
          markup_percent?: number
          min_price?: number
          price_adjustment_id?: string | null
          pricing_mode?: Database["public"]["Enums"]["pricing_mode"]
          purchase_cost?: number
          sale_price?: number
          source?: string
          suggested_price?: number
          tax_rate?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_price_history_price_adjustment_id_fkey"
            columns: ["price_adjustment_id"]
            isOneToOne: false
            referencedRelation: "price_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_price_history_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_suppliers: {
        Row: {
          created_at: string
          id: string
          is_preferred: boolean
          last_cost: number | null
          lead_time_days: number | null
          supplier_id: string
          supplier_sku: string | null
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_preferred?: boolean
          last_cost?: number | null
          lead_time_days?: number | null
          supplier_id: string
          supplier_sku?: string | null
          variant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_preferred?: boolean
          last_cost?: number | null
          lead_time_days?: number | null
          supplier_id?: string
          supplier_sku?: string | null
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_suppliers_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_suppliers_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          additional_cost: number
          barcode: string | null
          color: string | null
          created_at: string
          desired_margin_percent: number
          id: string
          is_active: boolean
          markup_percent: number
          max_stock: number
          min_price: number
          min_stock: number
          model: string | null
          pricing_mode: Database["public"]["Enums"]["pricing_mode"]
          product_id: string
          purchase_cost: number
          sale_price: number
          size: string | null
          sku: string
          suggested_price: number
          tax_id: string | null
          tax_rate: number
          updated_at: string
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          additional_cost?: number
          barcode?: string | null
          color?: string | null
          created_at?: string
          desired_margin_percent?: number
          id?: string
          is_active?: boolean
          markup_percent?: number
          max_stock?: number
          min_price?: number
          min_stock?: number
          model?: string | null
          pricing_mode?: Database["public"]["Enums"]["pricing_mode"]
          product_id: string
          purchase_cost?: number
          sale_price?: number
          size?: string | null
          sku: string
          suggested_price?: number
          tax_id?: string | null
          tax_rate?: number
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          additional_cost?: number
          barcode?: string | null
          color?: string | null
          created_at?: string
          desired_margin_percent?: number
          id?: string
          is_active?: boolean
          markup_percent?: number
          max_stock?: number
          min_price?: number
          min_stock?: number
          model?: string | null
          pricing_mode?: Database["public"]["Enums"]["pricing_mode"]
          product_id?: string
          purchase_cost?: number
          sale_price?: number
          size?: string | null
          sku?: string
          suggested_price?: number
          tax_id?: string | null
          tax_rate?: number
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_variants_tax_id_fkey"
            columns: ["tax_id"]
            isOneToOne: false
            referencedRelation: "taxes"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          category_id: string | null
          code: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          category_id?: string | null
          code: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          unit?: string
          updated_at?: string
        }
        Update: {
          brand?: string | null
          category_id?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      promotion_items: {
        Row: {
          created_at: string
          id: string
          kit_id: string | null
          promotion_id: string
          quantity: number
          role: Database["public"]["Enums"]["promotion_item_role"]
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kit_id?: string | null
          promotion_id: string
          quantity?: number
          role?: Database["public"]["Enums"]["promotion_item_role"]
          variant_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kit_id?: string | null
          promotion_id?: string
          quantity?: number
          role?: Database["public"]["Enums"]["promotion_item_role"]
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "promotion_items_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "kits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_items_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      promotion_targets: {
        Row: {
          created_at: string
          id: string
          promotion_id: string
          target_id: string
          target_type: Database["public"]["Enums"]["promotion_target_type"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          promotion_id: string
          target_id: string
          target_type: Database["public"]["Enums"]["promotion_target_type"]
        }
        Update: {
          created_at?: string
          id?: string
          promotion_id?: string
          target_id?: string
          target_type?: Database["public"]["Enums"]["promotion_target_type"]
        }
        Relationships: [
          {
            foreignKeyName: "promotion_targets_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      promotion_usage: {
        Row: {
          applied_amount: number
          created_at: string
          customer_id: string | null
          id: string
          promotion_id: string
          sale_id: string | null
        }
        ComputedFields: never
        Insert: {
          applied_amount?: number
          created_at?: string
          customer_id?: string | null
          id?: string
          promotion_id: string
          sale_id?: string | null
        }
        Update: {
          applied_amount?: number
          created_at?: string
          customer_id?: string | null
          id?: string
          promotion_id?: string
          sale_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "promotion_usage_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_usage_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          description: string | null
          discount_type: Database["public"]["Enums"]["discount_type"]
          ends_at: string | null
          id: string
          is_active: boolean
          kind: Database["public"]["Enums"]["promotion_kind"]
          max_uses: number | null
          max_uses_per_customer: number | null
          min_quantity: number
          name: string
          priority: number
          stackable: boolean
          starts_at: string | null
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          discount_type?: Database["public"]["Enums"]["discount_type"]
          ends_at?: string | null
          id?: string
          is_active?: boolean
          kind?: Database["public"]["Enums"]["promotion_kind"]
          max_uses?: number | null
          max_uses_per_customer?: number | null
          min_quantity?: number
          name: string
          priority?: number
          stackable?: boolean
          starts_at?: string | null
          updated_at?: string
          value: number
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          discount_type?: Database["public"]["Enums"]["discount_type"]
          ends_at?: string | null
          id?: string
          is_active?: boolean
          kind?: Database["public"]["Enums"]["promotion_kind"]
          max_uses?: number | null
          max_uses_per_customer?: number | null
          min_quantity?: number
          name?: string
          priority?: number
          stackable?: boolean
          starts_at?: string | null
          updated_at?: string
          value?: number
        }
        Relationships: []
      }
      purchase_order_items: {
        Row: {
          discount_amount: number
          id: string
          purchase_order_id: string
          quantity: number
          received_quantity: number
          total: number
          unit_cost: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          discount_amount?: number
          id?: string
          purchase_order_id: string
          quantity: number
          received_quantity?: number
          total: number
          unit_cost: number
          variant_id: string
        }
        Update: {
          discount_amount?: number
          id?: string
          purchase_order_id?: string
          quantity?: number
          received_quantity?: number
          total?: number
          unit_cost?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          approved_by: string | null
          cancelled_at: string | null
          code: string
          created_at: string
          created_by: string | null
          discount_amount: number
          expected_date: string | null
          freight_amount: number
          id: string
          notes: string | null
          order_date: string
          other_costs: number
          payment_terms: string | null
          status: Database["public"]["Enums"]["purchase_status"]
          subtotal: number
          supplier_id: string
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          cancelled_at?: string | null
          code: string
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          expected_date?: string | null
          freight_amount?: number
          id?: string
          notes?: string | null
          order_date?: string
          other_costs?: number
          payment_terms?: string | null
          status?: Database["public"]["Enums"]["purchase_status"]
          subtotal?: number
          supplier_id: string
          total?: number
          updated_at?: string
        }
        Update: {
          approved_by?: string | null
          cancelled_at?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          expected_date?: string | null
          freight_amount?: number
          id?: string
          notes?: string | null
          order_date?: string
          other_costs?: number
          payment_terms?: string | null
          status?: Database["public"]["Enums"]["purchase_status"]
          subtotal?: number
          supplier_id?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_receipt_items: {
        Row: {
          id: string
          order_item_id: string
          quantity: number
          receipt_id: string
          total: number
          unit_cost: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_item_id: string
          quantity: number
          receipt_id: string
          total: number
          unit_cost: number
          variant_id: string
        }
        Update: {
          id?: string
          order_item_id?: string
          quantity?: number
          receipt_id?: string
          total?: number
          unit_cost?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_receipt_items_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "purchase_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_receipt_items_receipt_id_fkey"
            columns: ["receipt_id"]
            isOneToOne: false
            referencedRelation: "purchase_receipts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_receipt_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_receipts: {
        Row: {
          code: string
          created_at: string
          id: string
          invoice_date: string | null
          invoice_number: string | null
          notes: string | null
          purchase_order_id: string
          received_at: string
          received_by: string | null
          total: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          notes?: string | null
          purchase_order_id: string
          received_at?: string
          received_by?: string | null
          total?: number
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          notes?: string | null
          purchase_order_id?: string
          received_at?: string
          received_by?: string | null
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_receipts_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      receivable_installments: {
        Row: {
          amount: number
          created_at: string
          due_date: string
          expected_settlement_date: string | null
          fee_amount: number
          fee_percent: number
          id: string
          kind: Database["public"]["Enums"]["receivable_kind"]
          net_amount: number
          number: number
          paid_amount: number
          paid_at: string | null
          receivable_id: string
          settled_at: string | null
          settlement_account_id: string | null
          status: Database["public"]["Enums"]["financial_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          due_date: string
          expected_settlement_date?: string | null
          fee_amount?: number
          fee_percent?: number
          id?: string
          kind?: Database["public"]["Enums"]["receivable_kind"]
          net_amount?: number
          number: number
          paid_amount?: number
          paid_at?: string | null
          receivable_id: string
          settled_at?: string | null
          settlement_account_id?: string | null
          status?: Database["public"]["Enums"]["financial_status"]
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string
          expected_settlement_date?: string | null
          fee_amount?: number
          fee_percent?: number
          id?: string
          kind?: Database["public"]["Enums"]["receivable_kind"]
          net_amount?: number
          number?: number
          paid_amount?: number
          paid_at?: string | null
          receivable_id?: string
          settled_at?: string | null
          settlement_account_id?: string | null
          status?: Database["public"]["Enums"]["financial_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "receivable_installments_receivable_id_fkey"
            columns: ["receivable_id"]
            isOneToOne: false
            referencedRelation: "receivables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivable_installments_settlement_account_id_fkey"
            columns: ["settlement_account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      receivable_payments: {
        Row: {
          account_id: string | null
          amount: number
          created_at: string
          created_by: string | null
          discount_amount: number
          fine_amount: number
          id: string
          installment_id: string | null
          interest_amount: number
          notes: string | null
          receivable_id: string
          received_at: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          fine_amount?: number
          id?: string
          installment_id?: string | null
          interest_amount?: number
          notes?: string | null
          receivable_id: string
          received_at?: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          fine_amount?: number
          id?: string
          installment_id?: string | null
          interest_amount?: number
          notes?: string | null
          receivable_id?: string
          received_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "receivable_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivable_payments_installment_id_fkey"
            columns: ["installment_id"]
            isOneToOne: false
            referencedRelation: "receivable_installments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivable_payments_receivable_id_fkey"
            columns: ["receivable_id"]
            isOneToOne: false
            referencedRelation: "receivables"
            referencedColumns: ["id"]
          },
        ]
      }
      receivable_settlements: {
        Row: {
          account_id: string
          amount: number
          created_at: string
          created_by: string | null
          id: string
          installment_id: string
          notes: string | null
          settled_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          installment_id: string
          notes?: string | null
          settled_at?: string
        }
        Update: {
          account_id?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          installment_id?: string
          notes?: string | null
          settled_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "receivable_settlements_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivable_settlements_installment_id_fkey"
            columns: ["installment_id"]
            isOneToOne: false
            referencedRelation: "receivable_installments"
            referencedColumns: ["id"]
          },
        ]
      }
      receivables: {
        Row: {
          cancelled_at: string | null
          category_id: string | null
          code: string
          competence_date: string | null
          created_at: string
          created_by: string | null
          customer_id: string | null
          description: string | null
          document_date: string | null
          id: string
          notes: string | null
          origin: Database["public"]["Enums"]["receivable_origin"]
          origin_id: string | null
          paid_amount: number
          status: Database["public"]["Enums"]["financial_status"]
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          category_id?: string | null
          code: string
          competence_date?: string | null
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          description?: string | null
          document_date?: string | null
          id?: string
          notes?: string | null
          origin?: Database["public"]["Enums"]["receivable_origin"]
          origin_id?: string | null
          paid_amount?: number
          status?: Database["public"]["Enums"]["financial_status"]
          total_amount: number
          updated_at?: string
        }
        Update: {
          cancelled_at?: string | null
          category_id?: string | null
          code?: string
          competence_date?: string | null
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          description?: string | null
          document_date?: string | null
          id?: string
          notes?: string | null
          origin?: Database["public"]["Enums"]["receivable_origin"]
          origin_id?: string | null
          paid_amount?: number
          status?: Database["public"]["Enums"]["financial_status"]
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "receivables_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivables_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_item_components: {
        Row: {
          created_at: string
          id: string
          quantity: number
          sale_item_id: string
          total_cost: number
          unit_cost: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          quantity: number
          sale_item_id: string
          total_cost?: number
          unit_cost?: number
          variant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          quantity?: number
          sale_item_id?: string
          total_cost?: number
          unit_cost?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_item_components_sale_item_id_fkey"
            columns: ["sale_item_id"]
            isOneToOne: false
            referencedRelation: "sale_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_item_components_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_items: {
        Row: {
          cost_total: number
          created_at: string
          discount_amount: number
          id: string
          item_type: Database["public"]["Enums"]["sale_item_type"]
          kit_id: string | null
          original_unit_price: number | null
          promotion_id: string | null
          quantity: number
          sale_id: string
          sort_order: number
          total: number
          unit_price: number
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          cost_total?: number
          created_at?: string
          discount_amount?: number
          id?: string
          item_type?: Database["public"]["Enums"]["sale_item_type"]
          kit_id?: string | null
          original_unit_price?: number | null
          promotion_id?: string | null
          quantity: number
          sale_id: string
          sort_order?: number
          total?: number
          unit_price?: number
          variant_id?: string | null
        }
        Update: {
          cost_total?: number
          created_at?: string
          discount_amount?: number
          id?: string
          item_type?: Database["public"]["Enums"]["sale_item_type"]
          kit_id?: string | null
          original_unit_price?: number | null
          promotion_id?: string | null
          quantity?: number
          sale_id?: string
          sort_order?: number
          total?: number
          unit_price?: number
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sale_items_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "kits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_payments: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          fee_amount: number
          fee_percent: number
          id: string
          installments: number
          net_amount: number
          payment_method_id: string | null
          sale_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          fee_amount?: number
          fee_percent?: number
          id?: string
          installments?: number
          net_amount?: number
          payment_method_id?: string | null
          sale_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          fee_amount?: number
          fee_percent?: number
          id?: string
          installments?: number
          net_amount?: number
          payment_method_id?: string | null
          sale_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_payments_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_payments_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_return_items: {
        Row: {
          created_at: string
          id: string
          quantity: number
          refund_amount: number
          restock: boolean
          sale_item_id: string | null
          sale_return_id: string
          unit_price: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          quantity: number
          refund_amount?: number
          restock?: boolean
          sale_item_id?: string | null
          sale_return_id: string
          unit_price?: number
          variant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          quantity?: number
          refund_amount?: number
          restock?: boolean
          sale_item_id?: string | null
          sale_return_id?: string
          unit_price?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_return_items_sale_item_id_fkey"
            columns: ["sale_item_id"]
            isOneToOne: false
            referencedRelation: "sale_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_return_items_sale_return_id_fkey"
            columns: ["sale_return_id"]
            isOneToOne: false
            referencedRelation: "sale_returns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_return_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_return_payments: {
        Row: {
          account_id: string | null
          amount: number
          created_at: string
          id: string
          payment_method_id: string | null
          sale_return_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          created_at?: string
          id?: string
          payment_method_id?: string | null
          sale_return_id: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          created_at?: string
          id?: string
          payment_method_id?: string | null
          sale_return_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_return_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_return_payments_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_return_payments_sale_return_id_fkey"
            columns: ["sale_return_id"]
            isOneToOne: false
            referencedRelation: "sale_returns"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_returns: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          reason: string | null
          refund_amount: number
          returned_at: string
          sale_id: string
          status: Database["public"]["Enums"]["sale_return_status"]
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          reason?: string | null
          refund_amount?: number
          returned_at?: string
          sale_id: string
          status?: Database["public"]["Enums"]["sale_return_status"]
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          reason?: string | null
          refund_amount?: number
          returned_at?: string
          sale_id?: string
          status?: Database["public"]["Enums"]["sale_return_status"]
        }
        Relationships: [
          {
            foreignKeyName: "sale_returns_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          cash_session_id: string | null
          code: string
          confirmed_at: string | null
          cost_total: number
          created_at: string
          created_by: string | null
          customer_id: string | null
          discount_amount: number
          discount_authorized_by: string | null
          gross_profit: number
          id: string
          location_id: string | null
          notes: string | null
          sale_date: string
          seller_id: string | null
          status: Database["public"]["Enums"]["sale_status"]
          subtotal: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cash_session_id?: string | null
          code: string
          confirmed_at?: string | null
          cost_total?: number
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          discount_amount?: number
          discount_authorized_by?: string | null
          gross_profit?: number
          id?: string
          location_id?: string | null
          notes?: string | null
          sale_date?: string
          seller_id?: string | null
          status?: Database["public"]["Enums"]["sale_status"]
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cash_session_id?: string | null
          code?: string
          confirmed_at?: string | null
          cost_total?: number
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          discount_amount?: number
          discount_authorized_by?: string | null
          gross_profit?: number
          id?: string
          location_id?: string | null
          notes?: string | null
          sale_date?: string
          seller_id?: string | null
          status?: Database["public"]["Enums"]["sale_status"]
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_cash_session_id_fkey"
            columns: ["cash_session_id"]
            isOneToOne: false
            referencedRelation: "cash_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_items: {
        Row: {
          average_cost: number
          id: string
          location_id: string
          max_quantity: number | null
          min_quantity: number | null
          quantity: number
          reserved_quantity: number
          total_value: number
          updated_at: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          average_cost?: number
          id?: string
          location_id: string
          max_quantity?: number | null
          min_quantity?: number | null
          quantity?: number
          reserved_quantity?: number
          total_value?: number
          updated_at?: string
          variant_id: string
        }
        Update: {
          average_cost?: number
          id?: string
          location_id?: string
          max_quantity?: number | null
          min_quantity?: number | null
          quantity?: number
          reserved_quantity?: number
          total_value?: number
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_items_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_locations: {
        Row: {
          address: string | null
          created_at: string
          id: string
          is_active: boolean
          kind: string
          name: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          kind?: string
          name: string
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          kind?: string
          name?: string
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          balance_average_cost: number | null
          balance_quantity: number | null
          created_at: string
          created_by: string | null
          direction: number
          id: string
          location_id: string
          movement_date: string
          origin: Database["public"]["Enums"]["movement_origin"]
          origin_id: string | null
          purchase_receipt_id: string | null
          quantity: number
          reason: string | null
          related_movement_id: string | null
          stock_transfer_id: string | null
          total_cost: number
          type: Database["public"]["Enums"]["stock_movement_type"]
          unit_cost: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          balance_average_cost?: number | null
          balance_quantity?: number | null
          created_at?: string
          created_by?: string | null
          direction?: number
          id?: string
          location_id: string
          movement_date?: string
          origin?: Database["public"]["Enums"]["movement_origin"]
          origin_id?: string | null
          purchase_receipt_id?: string | null
          quantity: number
          reason?: string | null
          related_movement_id?: string | null
          stock_transfer_id?: string | null
          total_cost?: number
          type: Database["public"]["Enums"]["stock_movement_type"]
          unit_cost?: number
          variant_id: string
        }
        Update: {
          balance_average_cost?: number | null
          balance_quantity?: number | null
          created_at?: string
          created_by?: string | null
          direction?: number
          id?: string
          location_id?: string
          movement_date?: string
          origin?: Database["public"]["Enums"]["movement_origin"]
          origin_id?: string | null
          purchase_receipt_id?: string | null
          quantity?: number
          reason?: string | null
          related_movement_id?: string | null
          stock_transfer_id?: string | null
          total_cost?: number
          type?: Database["public"]["Enums"]["stock_movement_type"]
          unit_cost?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_purchase_receipt_id_fkey"
            columns: ["purchase_receipt_id"]
            isOneToOne: false
            referencedRelation: "purchase_receipts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_related_movement_id_fkey"
            columns: ["related_movement_id"]
            isOneToOne: false
            referencedRelation: "stock_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_stock_transfer_id_fkey"
            columns: ["stock_transfer_id"]
            isOneToOne: false
            referencedRelation: "stock_transfers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_reservations: {
        Row: {
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          origin: string
          origin_id: string | null
          quantity: number
          status: Database["public"]["Enums"]["stock_reservation_status"]
          stock_item_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          origin?: string
          origin_id?: string | null
          quantity: number
          status?: Database["public"]["Enums"]["stock_reservation_status"]
          stock_item_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          origin?: string
          origin_id?: string | null
          quantity?: number
          status?: Database["public"]["Enums"]["stock_reservation_status"]
          stock_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_reservations_stock_item_id_fkey"
            columns: ["stock_item_id"]
            isOneToOne: false
            referencedRelation: "stock_items"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_transfer_items: {
        Row: {
          id: string
          quantity: number
          total_cost: number
          transfer_id: string
          unit_cost: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          quantity: number
          total_cost?: number
          transfer_id: string
          unit_cost?: number
          variant_id: string
        }
        Update: {
          id?: string
          quantity?: number
          total_cost?: number
          transfer_id?: string
          unit_cost?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_transfer_items_transfer_id_fkey"
            columns: ["transfer_id"]
            isOneToOne: false
            referencedRelation: "stock_transfers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transfer_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_transfers: {
        Row: {
          code: string
          completed_at: string | null
          created_at: string
          from_location_id: string
          id: string
          notes: string | null
          requested_by: string | null
          status: Database["public"]["Enums"]["transfer_status"]
          to_location_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          completed_at?: string | null
          created_at?: string
          from_location_id: string
          id?: string
          notes?: string | null
          requested_by?: string | null
          status?: Database["public"]["Enums"]["transfer_status"]
          to_location_id: string
        }
        Update: {
          code?: string
          completed_at?: string | null
          created_at?: string
          from_location_id?: string
          id?: string
          notes?: string | null
          requested_by?: string | null
          status?: Database["public"]["Enums"]["transfer_status"]
          to_location_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_transfers_from_location_id_fkey"
            columns: ["from_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transfers_to_location_id_fkey"
            columns: ["to_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          city: string | null
          complement: string | null
          contact_name: string | null
          created_at: string
          district: string | null
          document: string | null
          email: string | null
          id: string
          is_active: boolean
          legal_name: string
          notes: string | null
          payment_terms_days: number
          phone: string | null
          state: string | null
          street: string | null
          street_number: string | null
          trade_name: string | null
          updated_at: string
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          complement?: string | null
          contact_name?: string | null
          created_at?: string
          district?: string | null
          document?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          legal_name: string
          notes?: string | null
          payment_terms_days?: number
          phone?: string | null
          state?: string | null
          street?: string | null
          street_number?: string | null
          trade_name?: string | null
          updated_at?: string
          zip_code?: string | null
        }
        Update: {
          city?: string | null
          complement?: string | null
          contact_name?: string | null
          created_at?: string
          district?: string | null
          document?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          legal_name?: string
          notes?: string | null
          payment_terms_days?: number
          phone?: string | null
          state?: string | null
          street?: string | null
          street_number?: string | null
          trade_name?: string | null
          updated_at?: string
          zip_code?: string | null
        }
        Relationships: []
      }
      taxes: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          is_percentage: boolean
          kind: string | null
          name: string
          rate: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_percentage?: boolean
          kind?: string | null
          name: string
          rate?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_percentage?: boolean
          kind?: string | null
          name?: string
          rate?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_price_adjustment: {
        Args: { p_adjustment: Json; p_items: Json }
        Returns: string
      }
      approve_inventory_count: { Args: { p_payload: Json }; Returns: Json }
      cancel_sale: { Args: { p_payload: Json }; Returns: Json }
      close_cash_session: { Args: { p_payload: Json }; Returns: Json }
      confirm_sale: { Args: { p_payload: Json }; Returns: Json }
      next_code: {
        Args: { p_entity: string; p_prefix?: string }
        Returns: string
      }
      receive_purchase: { Args: { p_payload: Json }; Returns: Json }
      register_sale_return: { Args: { p_payload: Json }; Returns: Json }
      settle_card_receivable: { Args: { p_payload: Json }; Returns: Json }
      settle_payable: { Args: { p_payload: Json }; Returns: Json }
      settle_receivable: { Args: { p_payload: Json }; Returns: Json }
    }
    Enums: {
      cash_movement_type:
        | "opening"
        | "sale"
        | "sale_return"
        | "cash_in"
        | "cash_out"
        | "closing"
        | "adjustment"
      cash_session_status: "open" | "closed"
      customer_type: "person" | "company"
      discount_type: "percentage" | "value"
      financial_account_kind: "cash" | "bank" | "card" | "other"
      financial_category_group:
        | "revenue"
        | "deduction"
        | "cost"
        | "expense"
        | "other"
      financial_direction: "in" | "out"
      financial_origin:
        | "sale"
        | "sale_return"
        | "purchase"
        | "payable"
        | "receivable"
        | "card_settlement"
        | "transfer"
        | "withdrawal"
        | "manual"
        | "adjustment"
        | "opening"
        | "closing"
      financial_status: "open" | "partial" | "paid" | "overdue" | "cancelled"
      inventory_count_status:
        | "draft"
        | "counting"
        | "review"
        | "approved"
        | "cancelled"
      inventory_count_type: "full" | "partial"
      movement_origin:
        | "purchase"
        | "return"
        | "adjustment"
        | "inventory"
        | "transfer"
        | "manual"
        | "sale"
        | "sale_return"
      payable_origin: "purchase" | "manual"
      payment_method_kind:
        | "cash"
        | "pix"
        | "debit"
        | "credit"
        | "transfer"
        | "other"
      price_adjustment_calculation: "current_price" | "recalculate"
      pricing_mode: "margin" | "markup"
      promotion_item_role: "required" | "reward"
      promotion_kind: "quantity_discount" | "combo" | "buy_x_get_y"
      promotion_target_type: "variant" | "kit" | "category"
      purchase_status:
        | "draft"
        | "ordered"
        | "partially_received"
        | "received"
        | "cancelled"
      receivable_kind:
        | "cash"
        | "pix"
        | "debit"
        | "credit"
        | "transfer"
        | "other"
      receivable_origin: "sale" | "manual"
      sale_item_type: "variant" | "kit"
      sale_return_status: "confirmed" | "cancelled"
      sale_status:
        | "draft"
        | "confirmed"
        | "cancelled"
        | "returned"
        | "partially_returned"
      stock_movement_type:
        | "entry"
        | "exit"
        | "transfer_in"
        | "transfer_out"
        | "loss"
        | "damage"
        | "return"
        | "adjustment"
        | "inventory"
      stock_reservation_status: "active" | "consumed" | "released" | "expired"
      transfer_status: "draft" | "in_transit" | "completed" | "cancelled"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      cash_movement_type: [
        "opening",
        "sale",
        "sale_return",
        "cash_in",
        "cash_out",
        "closing",
        "adjustment",
      ],
      cash_session_status: ["open", "closed"],
      customer_type: ["person", "company"],
      discount_type: ["percentage", "value"],
      financial_account_kind: ["cash", "bank", "card", "other"],
      financial_category_group: [
        "revenue",
        "deduction",
        "cost",
        "expense",
        "other",
      ],
      financial_direction: ["in", "out"],
      financial_origin: [
        "sale",
        "sale_return",
        "purchase",
        "payable",
        "receivable",
        "card_settlement",
        "transfer",
        "withdrawal",
        "manual",
        "adjustment",
        "opening",
        "closing",
      ],
      financial_status: ["open", "partial", "paid", "overdue", "cancelled"],
      inventory_count_status: [
        "draft",
        "counting",
        "review",
        "approved",
        "cancelled",
      ],
      inventory_count_type: ["full", "partial"],
      movement_origin: [
        "purchase",
        "return",
        "adjustment",
        "inventory",
        "transfer",
        "manual",
        "sale",
        "sale_return",
      ],
      payable_origin: ["purchase", "manual"],
      payment_method_kind: [
        "cash",
        "pix",
        "debit",
        "credit",
        "transfer",
        "other",
      ],
      price_adjustment_calculation: ["current_price", "recalculate"],
      pricing_mode: ["margin", "markup"],
      promotion_item_role: ["required", "reward"],
      promotion_kind: ["quantity_discount", "combo", "buy_x_get_y"],
      promotion_target_type: ["variant", "kit", "category"],
      purchase_status: [
        "draft",
        "ordered",
        "partially_received",
        "received",
        "cancelled",
      ],
      receivable_kind: ["cash", "pix", "debit", "credit", "transfer", "other"],
      receivable_origin: ["sale", "manual"],
      sale_item_type: ["variant", "kit"],
      sale_return_status: ["confirmed", "cancelled"],
      sale_status: [
        "draft",
        "confirmed",
        "cancelled",
        "returned",
        "partially_returned",
      ],
      stock_movement_type: [
        "entry",
        "exit",
        "transfer_in",
        "transfer_out",
        "loss",
        "damage",
        "return",
        "adjustment",
        "inventory",
      ],
      stock_reservation_status: ["active", "consumed", "released", "expired"],
      transfer_status: ["draft", "in_transit", "completed", "cancelled"],
    },
  },
} as const
