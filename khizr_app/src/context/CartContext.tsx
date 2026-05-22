
'use client';
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { supabase } from '../../lib/supabase';

interface CartItem {
  id: string; // Changed from number to string to support Supabase UUIDs
  name: string;
  price: number;
  quantity: number;
  image: string;
  size?: string;
  color?: string;
  product_id?: string;
}

interface Order {
  cartItems: CartItem[];
  deliveryAddress: string;
  total: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  deliveryAddress: string;
  setDeliveryAddress: (address: string) => void;
  coupon: string;
  setCoupon: (coupon: string) => void;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  orders: Order[];
  addOrder: (order: Order) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [deliveryAddress, setDeliveryAddress] = useState('2517 Washington Ave, Manchester, Kentucky 39495');
  const [coupon, setCoupon] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const fetchUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = coupon ? 5 : 0;
  const deliveryFee = 5;
  const total = subtotal - discount + deliveryFee;

  // Load cart from Supabase on mount (for logged-in users)
  useEffect(() => {
    const loadCart = async () => {
      const user = await fetchUser();
      if (!user) return;

      const { data: cartData, error } = await supabase
        .from('cart_items')
        .select(`
          id,
          quantity,
          selected_size,
          selected_color,
          product_id,
          products (
            id,
            name,
            price,
            image_url
          )
        `)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error loading cart:', error.message);
        return;
      }

      if (cartData && cartData.length > 0) {
        const mapped: CartItem[] = (cartData as any[]).map((item: any) => ({
          id: item.id.toString(),
          name: item.products?.name || '',
          price: Number(item.products?.price) || 0,
          quantity: item.quantity,
          image: item.products?.image_url || '/khizr.png',
          size: item.selected_size || '',
          color: item.selected_color || '',
          product_id: item.product_id,
        }));
        setCartItems(mapped);
      }
    };

    loadCart();
  }, []);

  // Sync cart item to Supabase
  const syncCartToSupabase = async (items: CartItem[]) => {
    const user = await fetchUser();
    if (!user) return;

    // Simple approach: delete all then re-insert
    await supabase.from('cart_items').delete().eq('user_id', user.id);

    if (items.length > 0) {
      const rows = items
        .filter(item => item.product_id)
        .map(item => ({
          user_id: user.id,
          product_id: item.product_id!,
          quantity: item.quantity,
          selected_size: item.size || '',
          selected_color: item.color || '',
        }));

      if (rows.length > 0) {
        await supabase.from('cart_items').insert(rows as any);
      }
    }
  };

  const addToCart = (item: CartItem) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === item.id);
      let newItems;
      if (existingItem) {
        newItems = prevItems.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        newItems = [...prevItems, { ...item, quantity: 1 }];
      }
      syncCartToSupabase(newItems);
      return newItems;
    });
  };

  const removeFromCart = (id: string) => {
    setCartItems((prevItems) => {
      const newItems = prevItems.filter((item) => item.id !== id);
      syncCartToSupabase(newItems);
      return newItems;
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(id);
      return;
    }
    setCartItems((prevItems) => {
      const newItems = prevItems.map((item) => (item.id === id ? { ...item, quantity } : item));
      syncCartToSupabase(newItems);
      return newItems;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    syncCartToSupabase([]);
  };

  const addOrder = async (order: Order) => {
    setOrders(prevOrders => [...prevOrders, order]);

    // Create order in Supabase
    const user = await fetchUser();
    if (user) {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          subtotal: subtotal,
          discount: discount,
          delivery_fee: deliveryFee,
          total: order.total,
          payment_method: 'cod',
          delivery_address: { address: order.deliveryAddress },
          coupon_code: coupon,
        } as any)
        .select('id')
        .single();

      if (orderData && !orderError) {
        // Insert order items
        const orderId = (orderData as any).id;
        const orderItems = order.cartItems.map(item => ({
          order_id: orderId,
          product_id: item.product_id || item.id.toString(),
          product_name: item.name,
          product_image: item.image,
          price: item.price,
          quantity: item.quantity,
          selected_size: item.size || '',
          selected_color: item.color || '',
        }));

        await supabase.from('order_items').insert(orderItems as any);
      }

      // Clear cart in Supabase
      await supabase.from('cart_items').delete().eq('user_id', user.id);
    }

    setCartItems([]);
  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, deliveryAddress, setDeliveryAddress, coupon, setCoupon, subtotal, discount, deliveryFee, total, orders, addOrder, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};
