'use client';
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Search, Filter, Package, ChevronRight, Menu, ArrowLeft, CheckCircle, Clock, XCircle, Truck, RefreshCw, ShoppingCart } from 'lucide-react';
import Footer from '../layout/Footer';
import Navbar from '../layout/Web_navbar';
import WebFooter from '../layout/Web_footer';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '../../../lib/supabase';
import { useCart } from '../../context/CartContext';

interface OrderItem {
  product_name?: string;
  product_image?: string;
  price?: number;
  selected_size?: string;
  selected_color?: string;
  product_id?: string;
}

interface Order {
  id: string;
  status: 'received' | 'cancelled' | 'delivered' | 'shipped' | 'processing';
  statusColor: string;
  date: string;
  title: string;
  size: string;
  color: string;
  price: string;
  image: string;
  showButtons: string[];
  rawItems?: OrderItem[];
}

interface Toast {
  message: string;
  type: 'success' | 'info' | 'error';
}

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'received': return 'bg-blue-100 text-blue-700 border border-blue-200';
    case 'cancelled': return 'bg-red-100 text-red-700 border border-red-200';
    case 'delivered': return 'bg-green-100 text-green-700 border border-green-200';
    case 'shipped': return 'bg-orange-100 text-orange-700 border border-orange-200';
    case 'processing': return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
    default: return 'bg-gray-100 text-gray-700 border border-gray-200';
  }
};

const getStatusDotColor = (status: string): string => {
  switch (status) {
    case 'received': return 'bg-blue-500';
    case 'cancelled': return 'bg-red-500';
    case 'delivered': return 'bg-green-500';
    case 'shipped': return 'bg-orange-500';
    case 'processing': return 'bg-yellow-500';
    default: return 'bg-gray-500';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'delivered': return <CheckCircle className="w-4 h-4" />;
    case 'cancelled': return <XCircle className="w-4 h-4" />;
    case 'shipped': return <Truck className="w-4 h-4" />;
    case 'processing': return <Clock className="w-4 h-4" />;
    default: return <Package className="w-4 h-4" />;
  }
};

const getStatusButtons = (status: string): string[] => {
  switch (status) {
    case 'received': return ['Cancel Order', 'Track Order'];
    case 'shipped': return ['Track Order'];
    case 'delivered': return ['Buy Again', 'Return / Exchange', 'Write a Review'];
    case 'cancelled': return ['Buy Again'];
    case 'processing': return ['Cancel Order'];
    default: return [];
  }
};

const OrdersPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<Toast | null>(null);
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();
  const { addToCart } = useCart();

  const showToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Fetch orders from Supabase
  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsLoading(false);
          return;
        }

        const { data: ordersData, error } = await supabase
          .from('orders')
          .select(`
            id,
            order_number,
            status,
            total,
            created_at,
            order_items (
              product_name,
              product_image,
              price,
              selected_size,
              selected_color,
              product_id
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching orders:', error.message);
          setIsLoading(false);
          return;
        }

        if (ordersData) {
          const mapped: Order[] = ordersData.map((o: any) => {
            const firstItem = o.order_items?.[0];
            const status = o.status as Order['status'];
            return {
              id: o.order_number?.toString() || o.id.substring(0, 8),
              status,
              statusColor: getStatusColor(status),
              date: new Date(o.created_at).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              }),
              title: firstItem?.product_name || 'Order',
              size: firstItem?.selected_size || '-',
              color: firstItem?.selected_color || '-',
              price: `₹${Number(o.total).toFixed(2)}`,
              image: firstItem?.product_image || '/khizr.png',
              showButtons: getStatusButtons(status),
              rawItems: o.order_items || [],
            };
          });
          setOrders(mapped);
        }
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Filter orders based on search query
  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return orders;
    const query = searchQuery.toLowerCase();
    return orders.filter(order =>
      order.title.toLowerCase().includes(query) ||
      order.id.toString().includes(query) ||
      order.status.toLowerCase().includes(query) ||
      order.color.toLowerCase().includes(query) ||
      order.size.toLowerCase().includes(query) ||
      order.date.toLowerCase().includes(query)
    );
  }, [searchQuery, orders]);

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'received': return 'Order Received';
      case 'cancelled': return 'Order Cancelled';
      case 'delivered': return 'Delivered';
      case 'shipped': return 'Shipped';
      case 'processing': return 'Processing';
      default: return 'Order Status';
    }
  };

  const handleBuyAgain = (order: Order) => {
    const firstItem = order.rawItems?.[0];
    if (firstItem) {
      addToCart({
        id: firstItem.product_id || order.id,
        name: firstItem.product_name || order.title,
        price: firstItem.price || 0,
        quantity: 1,
        image: firstItem.product_image || order.image,
        size: firstItem.selected_size || '',
        color: firstItem.selected_color || '',
        product_id: firstItem.product_id,
      });
      showToast(`"${order.title}" added to your cart!`, 'success');
    } else {
      showToast('Could not add item to cart. Please try again.', 'error');
    }
  };

  const handleButtonClick = (action: string, order: Order): void => {
    switch (action) {
      case 'Track Order':
        router.push('/orders');
        break;
      case 'Cancel Order':
        showToast('Order cancellation request submitted. We\'ll notify you once confirmed.', 'info');
        break;
      case 'Buy Again':
        handleBuyAgain(order);
        break;
      case 'Return / Exchange':
        showToast('Return & exchange requests can be raised within 30 days of delivery. Our team will reach out shortly.', 'info');
        break;
      case 'Write a Review':
        showToast('Review feature coming soon! Thank you for your feedback.', 'info');
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  const getButtonStyle = (button: string): string => {
    const base = 'py-2 px-4 rounded-lg border font-semibold text-sm transition-all duration-200 ';
    if (button === 'Cancel Order') return base + 'border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300';
    if (button === 'Track Order') return base + 'border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300';
    if (button === 'Buy Again') return base + 'border-green-200 text-green-700 hover:bg-green-50 hover:border-green-300';
    return base + 'border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300';
  };

  const hasOrders = orders.length > 0;
  const hasFilteredResults = filteredOrders.length > 0;

  // Check screen width on mount and on resize
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-[100] max-w-sm px-5 py-3.5 rounded-xl shadow-xl text-white text-sm font-medium flex items-start gap-3 transition-all duration-300 ${
            toast.type === 'success' ? 'bg-green-600' :
            toast.type === 'error' ? 'bg-red-600' :
            'bg-gray-800'
          }`}
        >
          {toast.type === 'success' && <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />}
          {toast.type === 'error' && <XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />}
          {toast.type === 'info' && <Package className="w-5 h-5 flex-shrink-0 mt-0.5" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Web Navbar - Only shown on non-mobile screens */}
      {!isMobile && <Navbar />}

      {/* Hamburger Menu Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 backdrop-blur-sm z-40"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Sidebar Menu - Only for mobile */}
      {isMobile && (
        <div
          className={`fixed top-0 left-0 h-full bg-white w-64 shadow-lg z-50 transform ${
            isMenuOpen ? 'translate-x-0' : '-translate-x-full'
          } transition-transform duration-300 ease-in-out rounded-r-lg`}
        >
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Menu</h2>
            <ul className="space-y-4">
              <li>
                <button onClick={() => router.push('/profile')} className="text-gray-700 hover:text-blue-600 text-lg transition-colors w-full text-left">
                  My Account
                </button>
              </li>
              <li>
                <button onClick={() => { setIsMenuOpen(false); }} className="text-blue-600 font-semibold text-lg w-full text-left">
                  My Orders
                </button>
              </li>
              <li>
                <button onClick={() => router.push('/wishlist')} className="text-gray-700 hover:text-blue-600 text-lg transition-colors w-full text-left">
                  Wishlist
                </button>
              </li>
              <li>
                <button
                  onClick={() => showToast('Need help? Contact us at support@khizr.com', 'info')}
                  className="text-gray-700 hover:text-blue-600 text-lg transition-colors w-full text-left"
                >
                  Help & Support
                </button>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Header - Mobile only */}
      {isMobile && (
        <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center">
            <button
              className="text-gray-700 focus:outline-none mr-3 p-1 hover:bg-gray-100 rounded-md transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            <button
              className="text-gray-700 focus:outline-none mr-3 p-1 hover:bg-gray-100 rounded-md transition-colors"
              onClick={() => router.back()}
              aria-label="Go back"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-semibold text-gray-800">My Orders</h1>
          </div>
          {hasOrders && (
            <div className="flex items-center gap-2 text-blue-600 cursor-pointer hover:text-blue-700 transition-colors">
              <Filter size={20} />
              <span className="text-sm font-medium">Filter</span>
            </div>
          )}
        </div>
      )}

      {/* Web Header */}
      {!isMobile && (
        <div className="bg-white shadow-sm py-4">
          <div className="max-w-7xl mx-auto px-6 flex items-center gap-4">
            <button
              className="text-gray-700 p-2 hover:bg-gray-100 rounded-full transition-colors"
              onClick={() => router.back()}
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold text-gray-800">My Orders</h1>
            <div className="flex items-center gap-4 ml-auto">
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search your orders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
              <button className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors px-4 py-2 border border-gray-200 rounded-lg hover:bg-blue-50">
                <Filter size={20} />
                <span className="font-medium">Filter</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search Bar - Mobile only */}
      {isMobile && hasOrders && (
        <div className="bg-white px-4 py-3 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search your orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={`flex-grow px-4 py-6 ${!isMobile ? 'max-w-7xl mx-auto w-full' : ''}`}>
        {isLoading ? (
          /* Loading State */
          <div className="flex flex-col items-center justify-center min-h-96 text-center">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Loading your orders...</p>
          </div>
        ) : !hasOrders ? (
          /* Empty State - No Orders */
          <div className="flex flex-col items-center justify-center min-h-96 text-center">
            <div className="relative mb-8">
              <div className="w-36 h-28 bg-blue-50 rounded-2xl flex items-center justify-center border-2 border-blue-100">
                <Package size={48} className="text-blue-400" />
              </div>
              <div className="absolute -top-2 -right-3 bg-white rounded-lg px-2 py-1 shadow-md border border-gray-200">
                <span className="text-xs text-gray-600 font-semibold">KHIZR</span>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mb-2">No Orders Yet</h2>
            <p className="text-gray-500 mb-8 max-w-xs leading-relaxed">
              You haven&apos;t placed any orders yet. Discover our latest collection and start shopping!
            </p>

            <button
              onClick={() => router.push('/')}
              className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 active:bg-blue-800 transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
            >
              <ShoppingCart className="w-5 h-5" />
              Start Shopping
            </button>
          </div>
        ) : !hasFilteredResults ? (
          /* No Search Results */
          <div className="flex flex-col items-center justify-center min-h-96 text-center">
            <div className="w-32 h-24 bg-gray-50 rounded-2xl flex items-center justify-center border-2 border-gray-200 mb-8">
              <Search size={40} className="text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No Results Found</h2>
            <p className="text-gray-500 mb-6 max-w-xs leading-relaxed">
              We couldn&apos;t find any orders matching &quot;{searchQuery}&quot;. Try a different search term.
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="text-blue-600 font-semibold hover:text-blue-700 transition-colors border border-blue-200 px-5 py-2 rounded-lg hover:bg-blue-50"
            >
              Clear Search
            </button>
          </div>
        ) : (
          /* Orders List */
          <div className="space-y-4">
            <div className="text-sm text-gray-500 mb-4">
              Showing <span className="font-semibold text-gray-700">{filteredOrders.length}</span> order{filteredOrders.length !== 1 ? 's' : ''}
              {searchQuery && (
                <span> for &quot;{searchQuery}&quot;</span>
              )}
            </div>
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all duration-200 overflow-hidden"
              >
                {/* Order Status Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${order.statusColor}`}>
                      {getStatusIcon(order.status)}
                      {getStatusText(order.status)}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Order #{order.id}</p>
                    <p className="text-xs text-gray-500 font-medium">{order.date}</p>
                  </div>
                </div>

                {/* Order Body */}
                <div className={`p-5 ${!isMobile ? 'flex items-start gap-6' : ''}`}>
                  {/* Product Image */}
                  <div className={`${isMobile ? 'flex gap-4' : 'flex gap-5 flex-1'}`}>
                    <div className={`${
                      isMobile ? 'w-20 h-20' : 'w-24 h-24'
                    } rounded-xl bg-gray-100 flex items-center justify-center border border-gray-200 flex-shrink-0 overflow-hidden`}>
                      {order.image && order.image !== '/khizr.png' ? (
                        <img src={order.image} alt={order.title} className="w-full h-full object-cover" />
                      ) : (
                        <Package className="text-gray-400" size={isMobile ? 24 : 28} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-semibold text-gray-800 leading-tight mb-1 ${!isMobile ? 'text-base' : 'text-sm'}`}>
                        {order.title}
                      </h4>
                      <div className="text-xs text-gray-500 space-y-0.5">
                        {order.size !== '-' && (
                          <p>Size: <span className="font-medium text-gray-700">{order.size}</span></p>
                        )}
                        {order.color !== '-' && (
                          <p>Color: <span className="font-medium text-gray-700">{order.color}</span></p>
                        )}
                      </div>
                      <p className={`font-bold text-gray-900 mt-2 ${!isMobile ? 'text-lg' : 'text-base'}`}>{order.price}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {order.showButtons.length > 0 && (
                    <div className={`flex gap-2 flex-wrap ${isMobile ? 'mt-4' : 'flex-col min-w-[160px]'}`}>
                      {order.showButtons.map((button, index) => (
                        <button
                          key={index}
                          onClick={() => handleButtonClick(button, order)}
                          className={`${getButtonStyle(button)} ${isMobile ? 'flex-1 min-w-[120px]' : 'w-full'}`}
                        >
                          {button}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer - Mobile only */}
      {isMobile && <Footer />}

      {/* Web Footer */}
      {!isMobile && <WebFooter />}
    </div>
  );
};

export default OrdersPage;