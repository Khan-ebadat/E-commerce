-- ============================================================================
-- KHIZR BUSINESS HUB PWA - Complete Supabase Database Schema
-- ============================================================================
-- Run this entire file in your Supabase Dashboard → SQL Editor
-- ============================================================================

-- ============================================================================
-- 1. EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 2. CUSTOM TYPES
-- ============================================================================
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('customer', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM ('processing', 'received', 'shipped', 'delivered', 'cancelled', 'returned');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM ('card', 'netbanking', 'wallet', 'cod');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE gender_type AS ENUM ('male', 'female', 'other');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================================
-- 3. TABLES
-- ============================================================================

-- --------------------------------
-- 3.1 PROFILES (extends auth.users)
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT DEFAULT '',
  last_name TEXT DEFAULT '',
  email TEXT,
  phone TEXT DEFAULT '',
  gender gender_type,
  avatar_url TEXT DEFAULT '',
  pan_card TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.2 USER ROLES
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role DEFAULT 'customer' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.3 CATEGORIES
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  icon TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.4 PRODUCTS
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  original_price DECIMAL(10,2),
  discount_percent INT DEFAULT 0,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  image_url TEXT DEFAULT '',
  avg_rating DECIMAL(2,1) DEFAULT 0,
  review_count INT DEFAULT 0,
  tag TEXT DEFAULT '',
  -- Product attributes
  material TEXT DEFAULT '',
  fit TEXT DEFAULT '',
  length TEXT DEFAULT '',
  occasion TEXT DEFAULT '',
  pattern TEXT DEFAULT '',
  colors JSONB DEFAULT '[]'::JSONB,
  sizes JSONB DEFAULT '[]'::JSONB,
  -- Stock & visibility
  stock_quantity INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.5 PRODUCT IMAGES
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INT DEFAULT 0,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.6 ADDRESSES
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT DEFAULT 'Home',
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT DEFAULT '',
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  country TEXT DEFAULT 'India',
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.7 CART ITEMS
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  selected_size TEXT DEFAULT '',
  selected_color TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id, selected_size, selected_color)
);

-- --------------------------------
-- 3.8 ORDERS
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number SERIAL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status order_status DEFAULT 'processing' NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount DECIMAL(10,2) DEFAULT 0,
  delivery_fee DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  payment_method payment_method DEFAULT 'cod',
  delivery_address JSONB NOT NULL DEFAULT '{}'::JSONB,
  coupon_code TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.9 ORDER ITEMS
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT DEFAULT '',
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  selected_size TEXT DEFAULT '',
  selected_color TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.10 WISHLISTS
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- --------------------------------
-- 3.11 REVIEWS
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  rating DECIMAL(2,1) NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- --------------------------------
-- 3.12 COUPONS
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  discount_type TEXT DEFAULT 'flat' CHECK (discount_type IN ('flat', 'percentage')),
  discount_value DECIMAL(10,2) NOT NULL DEFAULT 0,
  min_order_value DECIMAL(10,2) DEFAULT 0,
  max_discount DECIMAL(10,2),
  usage_limit INT DEFAULT NULL,
  times_used INT DEFAULT 0,
  valid_from TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.13 USER COUPONS (claimed coupons)
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.user_coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  coupon_id UUID NOT NULL REFERENCES public.coupons(id) ON DELETE CASCADE,
  is_used BOOLEAN DEFAULT FALSE,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, coupon_id)
);

-- --------------------------------
-- 3.14 NOTIFICATIONS
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'general',
  is_read BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.15 DEALS OF THE DAY
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.deals_of_the_day (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  type TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  discount_range TEXT DEFAULT '',
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------
-- 3.16 ADVERTISEMENTS
-- --------------------------------
CREATE TABLE IF NOT EXISTS public.advertisements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT DEFAULT '',
  image_url TEXT NOT NULL,
  link_url TEXT DEFAULT '',
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 4. INDEXES (for performance)
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_cart_items_user ON public.cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_wishlists_user ON public.wishlists(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_addresses_user ON public.addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id);

-- ============================================================================
-- 5. FUNCTIONS
-- ============================================================================

-- 5.1 Auto-create profile + role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'first_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'last_name', '')
  );

  INSERT INTO public.user_roles (id, role)
  VALUES (NEW.id, 'customer');

  RETURN NEW;
END;
$$;

-- 5.2 Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 5.3 Recalculate product rating when reviews change
CREATE OR REPLACE FUNCTION public.update_product_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  target_product_id UUID;
BEGIN
  -- Determine which product_id was affected
  IF TG_OP = 'DELETE' THEN
    target_product_id := OLD.product_id;
  ELSE
    target_product_id := NEW.product_id;
  END IF;

  -- Recalculate average rating and count
  UPDATE public.products
  SET
    avg_rating = COALESCE((
      SELECT ROUND(AVG(rating)::numeric, 1)
      FROM public.reviews
      WHERE product_id = target_product_id
    ), 0),
    review_count = (
      SELECT COUNT(*)
      FROM public.reviews
      WHERE product_id = target_product_id
    ),
    updated_at = NOW()
  WHERE id = target_product_id;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 6. TRIGGERS
-- ============================================================================

-- 6.1 Create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 6.2 Auto-update timestamps
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_roles_updated_at ON public.user_roles;
CREATE TRIGGER update_user_roles_updated_at
  BEFORE UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_products_updated_at ON public.products;
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_categories_updated_at ON public.categories;
CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_cart_items_updated_at ON public.cart_items;
CREATE TRIGGER update_cart_items_updated_at
  BEFORE UPDATE ON public.cart_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_addresses_updated_at ON public.addresses;
CREATE TRIGGER update_addresses_updated_at
  BEFORE UPDATE ON public.addresses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_reviews_updated_at ON public.reviews;
CREATE TRIGGER update_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 6.3 Recalculate product rating on review changes
DROP TRIGGER IF EXISTS on_review_change ON public.reviews;
CREATE TRIGGER on_review_change
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_product_rating();

-- ============================================================================
-- 7. ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals_of_the_day ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advertisements ENABLE ROW LEVEL SECURITY;

-- ---- PROFILES ----
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Profiles are created via trigger"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ---- USER ROLES ----
CREATE POLICY "Users can view own role"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Service role can manage roles"
  ON public.user_roles FOR ALL
  USING (auth.uid() = id);

-- ---- CATEGORIES (public read, admin write) ----
CREATE POLICY "Categories are viewable by everyone"
  ON public.categories FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage categories"
  ON public.categories FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ---- PRODUCTS (public read, admin write) ----
CREATE POLICY "Active products are viewable by everyone"
  ON public.products FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage products"
  ON public.products FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ---- PRODUCT IMAGES (public read, admin write) ----
CREATE POLICY "Product images are viewable by everyone"
  ON public.product_images FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage product images"
  ON public.product_images FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ---- ADDRESSES ----
CREATE POLICY "Users can view own addresses"
  ON public.addresses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own addresses"
  ON public.addresses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own addresses"
  ON public.addresses FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own addresses"
  ON public.addresses FOR DELETE
  USING (auth.uid() = user_id);

-- ---- CART ITEMS ----
CREATE POLICY "Users can view own cart"
  ON public.cart_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can add to own cart"
  ON public.cart_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart"
  ON public.cart_items FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove from own cart"
  ON public.cart_items FOR DELETE
  USING (auth.uid() = user_id);

-- ---- ORDERS ----
CREATE POLICY "Users can view own orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own orders"
  ON public.orders FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all orders"
  ON public.orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ---- ORDER ITEMS ----
CREATE POLICY "Users can view own order items"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own order items"
  ON public.order_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- ---- WISHLISTS ----
CREATE POLICY "Users can view own wishlist"
  ON public.wishlists FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can add to own wishlist"
  ON public.wishlists FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove from own wishlist"
  ON public.wishlists FOR DELETE
  USING (auth.uid() = user_id);

-- ---- REVIEWS ----
CREATE POLICY "Reviews are viewable by everyone"
  ON public.reviews FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews"
  ON public.reviews FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reviews"
  ON public.reviews FOR DELETE
  USING (auth.uid() = user_id);

-- ---- COUPONS (public read, admin write) ----
CREATE POLICY "Active coupons are viewable by authenticated users"
  ON public.coupons FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage coupons"
  ON public.coupons FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ---- USER COUPONS ----
CREATE POLICY "Users can view own coupons"
  ON public.user_coupons FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can claim coupons"
  ON public.user_coupons FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own coupons"
  ON public.user_coupons FOR UPDATE
  USING (auth.uid() = user_id);

-- ---- NOTIFICATIONS ----
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- ---- DEALS OF THE DAY (public read) ----
CREATE POLICY "Deals are viewable by everyone"
  ON public.deals_of_the_day FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage deals"
  ON public.deals_of_the_day FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ---- ADVERTISEMENTS (public read) ----
CREATE POLICY "Advertisements are viewable by everyone"
  ON public.advertisements FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage advertisements"
  ON public.advertisements FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- 8. STORAGE BUCKETS
-- ============================================================================

-- Product images bucket (public read)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  TRUE,
  5242880,  -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Review images bucket (public read)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'review-images',
  'review-images',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- User avatars bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  TRUE,
  2097152,  -- 2MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for product-images
CREATE POLICY "Product images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

CREATE POLICY "Admins can upload product images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images'
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update product images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'product-images'
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete product images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images'
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Storage policies for review-images
CREATE POLICY "Review images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'review-images');

CREATE POLICY "Authenticated users can upload review images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'review-images'
    AND auth.role() = 'authenticated'
  );

-- Storage policies for avatars
CREATE POLICY "Avatar images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- ============================================================================
-- 9. SEED DATA (Sample categories, products, deals, advertisements)
-- ============================================================================

-- Seed Categories
INSERT INTO public.categories (name, icon, display_order) VALUES
  ('Fashion', '👕', 1),
  ('Electronics', '📱', 2),
  ('Appliance', '🧺', 3),
  ('Beauty', '💄', 4),
  ('Home', '🏠', 5),
  ('Sports', '⚽', 6),
  ('Books', '📚', 7)
ON CONFLICT (name) DO NOTHING;

-- Seed Products
INSERT INTO public.products (id, name, description, price, original_price, discount_percent, image_url, avg_rating, review_count, tag, material, fit, length, occasion, pattern, colors, sizes, stock_quantity, category_id) VALUES
  -- Electronics / Deals
  (uuid_generate_v4(), 'Wireless Router', 'High-speed wireless router for seamless internet connectivity.', 49.99, 79.99, 40, '/khizr.png', 4.5, 1200, '', '', '', '', '', '', '[{"id":"Black","hex":"#000000"},{"id":"White","hex":"#FFFFFF"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 100, (SELECT id FROM public.categories WHERE name = 'Electronics')),
  (uuid_generate_v4(), 'Webcam HD', '1080p HD webcam for clear video calls and streaming.', 59.99, 99.99, 40, '/khizr.png', 4.2, 950, '', '', '', '', '', '', '[{"id":"Black","hex":"#000000"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 50, (SELECT id FROM public.categories WHERE name = 'Electronics')),
  (uuid_generate_v4(), 'Portable SSD', 'Ultra-fast external SSD for quick data transfer and storage.', 129.99, 199.99, 35, '/khizr.png', 4.7, 1500, '', '', '', '', '', '', '[{"id":"Grey","hex":"#808080"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 75, (SELECT id FROM public.categories WHERE name = 'Electronics')),
  (uuid_generate_v4(), 'Mesh Wi-Fi System', 'Expand your Wi-Fi coverage with this easy-to-set-up mesh system.', 39.99, 69.99, 40, '/khizr.png', 4.3, 800, '', '', '', '', '', '', '[{"id":"White","hex":"#FFFFFF"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 60, (SELECT id FROM public.categories WHERE name = 'Electronics')),

  -- Footwear
  (uuid_generate_v4(), 'Adidas white sneakers for men', 'Classic white Adidas sneakers for everyday wear.', 69.00, 100.00, 30, '/khizr.png', 4.0, 682, 'Top Seller', '', '', '', '', '', '[{"id":"White","hex":"#FFFFFF"},{"id":"Black","hex":"#000000"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 200, (SELECT id FROM public.categories WHERE name = 'Sports')),
  (uuid_generate_v4(), 'Nike black running shoes for men', 'Lightweight Nike running shoes for optimal performance.', 75.00, 100.00, 25, '/khizr.png', 4.2, 412, '', '', '', '', '', '', '[{"id":"Black","hex":"#000000"},{"id":"Red","hex":"#FF0000"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 150, (SELECT id FROM public.categories WHERE name = 'Sports')),
  (uuid_generate_v4(), 'Puma casual shoes', 'Comfortable Puma casual shoes for a relaxed style.', 55.00, 80.00, 30, '/khizr.png', 4.1, 300, 'New', '', '', '', '', '', '[{"id":"Blue","hex":"#0000FF"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 100, (SELECT id FROM public.categories WHERE name = 'Sports')),
  (uuid_generate_v4(), 'Reebok training shoes', 'Durable Reebok training shoes for your workout sessions.', 60.00, 90.00, 33, '/khizr.png', 4.3, 250, '', '', '', '', '', '', '[{"id":"Grey","hex":"#808080"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 120, (SELECT id FROM public.categories WHERE name = 'Sports')),

  -- Fashion (shirts/clothing)
  (uuid_generate_v4(), 'Allen Solly Regular fit cotton shirt', '', 32.00, 38.00, 16, '/khizr.png', 4.4, 4123, 'Top Seller', 'Cotton', 'Regular', 'Regular', 'Casual', 'Solid', '[{"id":"Blue","hex":"#3B82F6"},{"id":"Pink","hex":"#EC4899"},{"id":"Black","hex":"#000000"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 300, (SELECT id FROM public.categories WHERE name = 'Fashion')),
  (uuid_generate_v4(), 'Calvin Klein Regular fit slim fit shirt', '', 52.00, 65.00, 20, '/khizr.png', 4.2, 214, '', 'Cotton Blend', 'Slim', 'Regular', 'Formal', 'Solid', '[{"id":"White","hex":"#FFFFFF"},{"id":"Blue","hex":"#3B82F6"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 180, (SELECT id FROM public.categories WHERE name = 'Fashion')),
  (uuid_generate_v4(), 'Zara Slim Fit Jeans', '', 45.00, 55.00, 18, '/khizr.png', 4.0, 150, '', 'Denim', 'Slim', 'Full', 'Casual', 'Solid', '[{"id":"Blue","hex":"#0000FF"},{"id":"Black","hex":"#000000"}]'::JSONB, '["28","30","32","34"]'::JSONB, 250, (SELECT id FROM public.categories WHERE name = 'Fashion')),
  (uuid_generate_v4(), 'H&M Casual T-shirt', '', 20.00, 25.00, 20, '/khizr.png', 4.1, 100, '', 'Cotton', 'Regular', 'Regular', 'Casual', 'Graphic', '[{"id":"White","hex":"#FFFFFF"},{"id":"Grey","hex":"#808080"}]'::JSONB, '["S","M","L","XL"]'::JSONB, 500, (SELECT id FROM public.categories WHERE name = 'Fashion'))
ON CONFLICT DO NOTHING;

-- Seed Deals of the Day
INSERT INTO public.deals_of_the_day (title, type, image_url, discount_range, display_order) VALUES
  ('Running Shoes Deal', 'Running Shoes', '/khizr.png', 'Upto 40% OFF', 1),
  ('Sneakers Deal', 'Sneakers', '/khizr.png', '40-60% OFF', 2),
  ('Wrist Watches Deal', 'Wrist Watches', '/khizr.png', 'Upto 40% OFF', 3),
  ('Bluetooth Speakers Deal', 'Bluetooth Speakers', '/khizr.png', '40-60% OFF', 4)
ON CONFLICT DO NOTHING;

-- Seed Advertisements
INSERT INTO public.advertisements (title, image_url, display_order) VALUES
  ('Min 15% OFF', 'https://placehold.co/1200x400/FF5733/FFFFFF?text=MIN+15%25+OFF', 1),
  ('Big Savings!', 'https://placehold.co/1200x400/33FF57/FFFFFF?text=BIG+SAVINGS!', 2),
  ('New Arrivals!', 'https://placehold.co/1200x400/3357FF/FFFFFF?text=NEW+ARRIVALS!', 3)
ON CONFLICT DO NOTHING;

-- Seed a sample coupon
INSERT INTO public.coupons (code, description, discount_type, discount_value, min_order_value, is_active) VALUES
  ('SAVE5', '$5 off on any order', 'flat', 5.00, 10.00, TRUE),
  ('WELCOME10', '10% off for new users', 'percentage', 10.00, 0, TRUE),
  ('KHIZR20', '20% off up to $50', 'percentage', 20.00, 50.00, TRUE)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DONE! Your database is ready.
-- ============================================================================
