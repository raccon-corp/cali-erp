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
      payment_methods: {
        Row: {
          created_at: string
          fee_percent: number
          id: string
          is_active: boolean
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
          max_installments?: number
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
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
        Relationships: [
          {
            foreignKeyName: "pricing_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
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
        Args: {
          p_adjustment: Json
          p_items: Json
        }
        Returns: string
      }
    }
    Enums: {
      discount_type: "percentage" | "value"
      movement_origin:
        | "purchase"
        | "return"
        | "adjustment"
        | "inventory"
        | "transfer"
        | "manual"
      price_adjustment_calculation: "current_price" | "recalculate"
      pricing_mode: "margin" | "markup"
      purchase_status:
        | "draft"
        | "ordered"
        | "partially_received"
        | "received"
        | "cancelled"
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
      discount_type: ["percentage", "value"],
      movement_origin: [
        "purchase",
        "return",
        "adjustment",
        "inventory",
        "transfer",
        "manual",
      ],
      price_adjustment_calculation: ["current_price", "recalculate"],
      pricing_mode: ["margin", "markup"],
      purchase_status: [
        "draft",
        "ordered",
        "partially_received",
        "received",
        "cancelled",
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
