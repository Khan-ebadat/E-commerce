-- ============================================================================
-- ADMIN ROLES MIGRATION
-- Run this in Supabase Dashboard → SQL Editor
-- Extends user_roles table with granular admin permissions
-- ============================================================================

-- Add granular admin role columns
ALTER TABLE public.user_roles
  ADD COLUMN IF NOT EXISTS is_super_admin BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS admin_permissions JSONB DEFAULT '{}'::JSONB;

-- Update comment for clarity
COMMENT ON COLUMN public.user_roles.is_super_admin IS 'Super admin has unrestricted access to all admin sections';
COMMENT ON COLUMN public.user_roles.admin_permissions IS 
  'Granular permissions JSON: { orders: bool, products: bool, inventory: bool, categories: bool, users: bool, payments: bool, coupons: bool, deals: bool, ads: bool, reviews: bool, settings: bool }';

-- Helper function: check if a user has a specific admin permission
CREATE OR REPLACE FUNCTION public.has_admin_permission(user_uuid UUID, permission TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_role user_role;
  v_is_super BOOLEAN;
  v_perms JSONB;
BEGIN
  SELECT role, is_super_admin, admin_permissions
  INTO v_role, v_is_super, v_perms
  FROM public.user_roles
  WHERE id = user_uuid;

  IF v_role <> 'admin' THEN RETURN FALSE; END IF;
  IF v_is_super THEN RETURN TRUE; END IF;
  RETURN COALESCE((v_perms ->> permission)::BOOLEAN, FALSE);
END;
$$;
-- Helper function: check if a user is an admin (bypasses RLS to avoid recursion)
CREATE OR REPLACE FUNCTION public.is_admin(user_uuid UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE id = user_uuid AND role = 'admin'
  );
END;
$$;

-- Helper function: check if a user is a super admin (bypasses RLS to avoid recursion)
CREATE OR REPLACE FUNCTION public.is_super_admin(user_uuid UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE id = user_uuid AND role = 'admin' AND is_super_admin = TRUE
  );
END;
$$;

-- Drop old policies to prevent collision
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Super admins can update roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage all orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can view all order items" ON public.order_items;
DROP POLICY IF EXISTS "Admins can manage all notifications" ON public.notifications;

-- Allow admins to view all profiles (needed for user management)
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    public.is_admin(auth.uid())
  );

-- Allow admins to view all user_roles (needed for role management)
CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  USING (
    public.is_admin(auth.uid())
  );

-- Allow super_admins to update roles
CREATE POLICY "Super admins can update roles"
  ON public.user_roles FOR UPDATE
  USING (
    public.is_super_admin(auth.uid())
  );

-- Allow admins to view all orders
CREATE POLICY "Admins can manage all orders"
  ON public.orders FOR ALL
  USING (
    public.is_admin(auth.uid())
  );

-- Allow admins to view all order items
CREATE POLICY "Admins can view all order items"
  ON public.order_items FOR SELECT
  USING (
    public.is_admin(auth.uid())
  );

-- Allow admins to view all notifications
CREATE POLICY "Admins can manage all notifications"
  ON public.notifications FOR ALL
  USING (
    public.is_admin(auth.uid())
  );

-- ============================================================================
-- OPTIONAL: Promote a user to super_admin
-- Replace 'USER_UUID_HERE' with the actual user UUID from auth.users
-- ============================================================================
-- UPDATE public.user_roles
-- SET role = 'admin', is_super_admin = TRUE,
--     admin_permissions = '{"orders":true,"products":true,"inventory":true,"categories":true,"users":true,"payments":true,"coupons":true,"deals":true,"ads":true,"reviews":true,"settings":true}'::JSONB
-- WHERE id = 'USER_UUID_HERE';
