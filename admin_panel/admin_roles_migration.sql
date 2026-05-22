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

-- Allow admins to view all profiles (needed for user management)
CREATE POLICY IF NOT EXISTS "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Allow admins to view all user_roles (needed for role management)
CREATE POLICY IF NOT EXISTS "Admins can view all roles"
  ON public.user_roles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Allow super_admins to update roles
CREATE POLICY IF NOT EXISTS "Super admins can update roles"
  ON public.user_roles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin' AND is_super_admin = TRUE
    )
  );

-- Allow admins to view all orders
CREATE POLICY IF NOT EXISTS "Admins can manage all orders"
  ON public.orders FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Allow admins to view all order items
CREATE POLICY IF NOT EXISTS "Admins can view all order items"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Allow admins to view all notifications
CREATE POLICY IF NOT EXISTS "Admins can manage all notifications"
  ON public.notifications FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- OPTIONAL: Promote a user to super_admin
-- Replace 'USER_UUID_HERE' with the actual user UUID from auth.users
-- ============================================================================
-- UPDATE public.user_roles
-- SET role = 'admin', is_super_admin = TRUE,
--     admin_permissions = '{"orders":true,"products":true,"inventory":true,"categories":true,"users":true,"payments":true,"coupons":true,"deals":true,"ads":true,"reviews":true,"settings":true}'::JSONB
-- WHERE id = 'USER_UUID_HERE';
