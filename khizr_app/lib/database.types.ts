// ============================================================================
// Database type definitions for Supabase - Khizr Business Hub PWA
// ============================================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'customer' | 'admin';
export type OrderStatus = 'processing' | 'received' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
export type PaymentMethod = 'card' | 'netbanking' | 'wallet' | 'cod';
export type GenderType = 'male' | 'female' | 'other';

export interface ColorOption {
  id: string;
  hex: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          first_name: string;
          last_name: string;
          email: string | null;
          phone: string;
          gender: GenderType | null;
          avatar_url: string;
          pan_card: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          first_name?: string;
          last_name?: string;
          email?: string | null;
          phone?: string;
          gender?: GenderType | null;
          avatar_url?: string;
          pan_card?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          first_name?: string;
          last_name?: string;
          email?: string | null;
          phone?: string;
          gender?: GenderType | null;
          avatar_url?: string;
          pan_card?: string;
          updated_at?: string;
        };
      };
      user_roles: {
        Row: {
          id: string;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          role?: UserRole;
          updated_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          icon: string;
          image_url: string;
          display_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          icon?: string;
          image_url?: string;
          display_order?: number;
          is_active?: boolean;
        };
        Update: {
          name?: string;
          icon?: string;
          image_url?: string;
          display_order?: number;
          is_active?: boolean;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          description: string;
          price: number;
          original_price: number | null;
          discount_percent: number;
          category_id: string | null;
          image_url: string;
          avg_rating: number;
          review_count: number;
          tag: string;
          material: string;
          fit: string;
          length: string;
          occasion: string;
          pattern: string;
          colors: ColorOption[];
          sizes: string[];
          stock_quantity: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string;
          price: number;
          original_price?: number | null;
          discount_percent?: number;
          category_id?: string | null;
          image_url?: string;
          avg_rating?: number;
          review_count?: number;
          tag?: string;
          material?: string;
          fit?: string;
          length?: string;
          occasion?: string;
          pattern?: string;
          colors?: ColorOption[];
          sizes?: string[];
          stock_quantity?: number;
          is_active?: boolean;
        };
        Update: {
          name?: string;
          description?: string;
          price?: number;
          original_price?: number | null;
          discount_percent?: number;
          category_id?: string | null;
          image_url?: string;
          tag?: string;
          material?: string;
          fit?: string;
          length?: string;
          occasion?: string;
          pattern?: string;
          colors?: ColorOption[];
          sizes?: string[];
          stock_quantity?: number;
          is_active?: boolean;
        };
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          image_url: string;
          display_order: number;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          image_url: string;
          display_order?: number;
          is_primary?: boolean;
        };
        Update: {
          product_id?: string;
          image_url?: string;
          display_order?: number;
          is_primary?: boolean;
        };
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          full_name: string;
          phone: string;
          address_line1: string;
          address_line2: string;
          city: string;
          state: string;
          pincode: string;
          country: string;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label?: string;
          full_name: string;
          phone: string;
          address_line1: string;
          address_line2?: string;
          city: string;
          state: string;
          pincode: string;
          country?: string;
          is_default?: boolean;
        };
        Update: {
          label?: string;
          full_name?: string;
          phone?: string;
          address_line1?: string;
          address_line2?: string;
          city?: string;
          state?: string;
          pincode?: string;
          country?: string;
          is_default?: boolean;
        };
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          quantity: number;
          selected_size: string;
          selected_color: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          quantity?: number;
          selected_size?: string;
          selected_color?: string;
        };
        Update: {
          quantity?: number;
          selected_size?: string;
          selected_color?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          order_number: number;
          user_id: string;
          status: OrderStatus;
          subtotal: number;
          discount: number;
          delivery_fee: number;
          total: number;
          payment_method: PaymentMethod;
          delivery_address: Json;
          coupon_code: string;
          notes: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          status?: OrderStatus;
          subtotal: number;
          discount?: number;
          delivery_fee?: number;
          total: number;
          payment_method?: PaymentMethod;
          delivery_address: Json;
          coupon_code?: string;
          notes?: string;
        };
        Update: {
          status?: OrderStatus;
          subtotal?: number;
          discount?: number;
          delivery_fee?: number;
          total?: number;
          payment_method?: PaymentMethod;
          delivery_address?: Json;
          coupon_code?: string;
          notes?: string;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          product_name: string;
          product_image: string;
          price: number;
          quantity: number;
          selected_size: string;
          selected_color: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          product_name: string;
          product_image?: string;
          price: number;
          quantity?: number;
          selected_size?: string;
          selected_color?: string;
        };
        Update: {
          product_name?: string;
          product_image?: string;
          price?: number;
          quantity?: number;
          selected_size?: string;
          selected_color?: string;
        };
      };
      wishlists: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
        };
        Update: Record<string, never>;
      };
      reviews: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          rating: number;
          comment: string;
          image_url: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          rating: number;
          comment?: string;
          image_url?: string;
        };
        Update: {
          rating?: number;
          comment?: string;
          image_url?: string;
        };
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          description: string;
          discount_type: string;
          discount_value: number;
          min_order_value: number;
          max_discount: number | null;
          usage_limit: number | null;
          times_used: number;
          valid_from: string;
          valid_until: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          description?: string;
          discount_type?: string;
          discount_value: number;
          min_order_value?: number;
          max_discount?: number | null;
          usage_limit?: number | null;
          valid_from?: string;
          valid_until?: string | null;
          is_active?: boolean;
        };
        Update: {
          code?: string;
          description?: string;
          discount_type?: string;
          discount_value?: number;
          min_order_value?: number;
          max_discount?: number | null;
          usage_limit?: number | null;
          times_used?: number;
          valid_from?: string;
          valid_until?: string | null;
          is_active?: boolean;
        };
      };
      user_coupons: {
        Row: {
          id: string;
          user_id: string;
          coupon_id: string;
          is_used: boolean;
          used_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          coupon_id: string;
          is_used?: boolean;
          used_at?: string | null;
        };
        Update: {
          is_used?: boolean;
          used_at?: string | null;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: string;
          is_read: boolean;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          type?: string;
          is_read?: boolean;
          metadata?: Json;
        };
        Update: {
          title?: string;
          message?: string;
          type?: string;
          is_read?: boolean;
          metadata?: Json;
        };
      };
      deals_of_the_day: {
        Row: {
          id: string;
          title: string;
          type: string;
          image_url: string;
          discount_range: string;
          product_id: string | null;
          category_id: string | null;
          starts_at: string;
          ends_at: string | null;
          is_active: boolean;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          type?: string;
          image_url?: string;
          discount_range?: string;
          product_id?: string | null;
          category_id?: string | null;
          starts_at?: string;
          ends_at?: string | null;
          is_active?: boolean;
          display_order?: number;
        };
        Update: {
          title?: string;
          type?: string;
          image_url?: string;
          discount_range?: string;
          product_id?: string | null;
          category_id?: string | null;
          starts_at?: string;
          ends_at?: string | null;
          is_active?: boolean;
          display_order?: number;
        };
      };
      advertisements: {
        Row: {
          id: string;
          title: string;
          image_url: string;
          link_url: string;
          display_order: number;
          is_active: boolean;
          starts_at: string;
          ends_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title?: string;
          image_url: string;
          link_url?: string;
          display_order?: number;
          is_active?: boolean;
          starts_at?: string;
          ends_at?: string | null;
        };
        Update: {
          title?: string;
          image_url?: string;
          link_url?: string;
          display_order?: number;
          is_active?: boolean;
          starts_at?: string;
          ends_at?: string | null;
        };
      };
    };
  };
}
