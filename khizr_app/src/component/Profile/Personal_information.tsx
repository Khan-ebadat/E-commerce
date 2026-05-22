'use client';
import React, { useState, useEffect } from 'react';
import { ChevronRight, Edit3, User, ShoppingBag, CreditCard, Package, Save, X, LogOut, Phone, Mail } from 'lucide-react';
import AddressManagement from './Addresses';
import PANCardForm from './Pan_Card_Info';
import FlipGiftCard from './GiftCard';
import FlipUpiFaq from './Saved_Upi';
import ManageSavedCardsFAQ from './Saved_Card';
import CouponPage from './Coupon';
import NoReviewsPage from './Review_rating';
import AllCaughtUpPage from './Notification';
import WishlistPage from './Wishlist';
import Navbar from '../layout/Web_navbar';
import WebFooter from '../layout/Web_footer';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';

const ProfilePage = () => {
  const { profile, updateProfile, signOut } = useAuth();
  const router = useRouter();

  const [personalInfo, setPersonalInfo] = useState({
    firstName: '',
    lastName: '',
    gender: '',
    email: '',
    mobile: ''
  });

  const [isEditing, setIsEditing] = useState({
    personal: false,
    email: false,
    mobile: false
  });

  const [activeSection, setActiveSection] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Load profile data into local state when it's available
  useEffect(() => {
    if (profile) {
      setPersonalInfo({
        firstName: profile.first_name || '',
        lastName: profile.last_name || '',
        gender: profile.gender || '',
        email: profile.email || '',
        mobile: profile.phone || ''
      });
    }
  }, [profile]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleInputChange = (field: string, value: string) => {
    setPersonalInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const toggleEdit = (section: 'personal' | 'email' | 'mobile') => {
    setIsEditing(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleSaveProfile = async (section: 'personal' | 'email' | 'mobile') => {
    setIsSaving(true);
    const updates: Record<string, string> = {};

    if (section === 'personal') {
      updates.first_name = personalInfo.firstName;
      updates.last_name = personalInfo.lastName;
      updates.gender = personalInfo.gender;
    } else if (section === 'email') {
      updates.email = personalInfo.email;
    } else if (section === 'mobile') {
      updates.phone = personalInfo.mobile;
    }

    const { error } = await updateProfile(updates);

    if (error) {
      showToast('Error updating profile: ' + error.message, 'error');
    } else {
      setIsEditing(prev => ({ ...prev, [section]: false }));
      showToast('Profile updated successfully!');
    }
    setIsSaving(false);
  };

  const handleLogout = async () => {
    await signOut();
    router.push('/login');
  };

  const handleSidebarClick = (id: string) => {
    if (id === 'orders') {
      router.push('/orders');
    } else {
      setActiveSection(id);
    }
  };

  const sidebarItems = [
    { id: 'orders', icon: ShoppingBag, label: 'MY ORDERS', hasArrow: true },
    {
      id: 'account',
      icon: User,
      label: 'ACCOUNT SETTINGS',
      hasArrow: false,
      subItems: [
        { id: 'profile', label: 'Profile Information' },
        { id: 'addresses', label: 'Manage Addresses' },
        { id: 'pan', label: 'PAN Card Information' }
      ]
    },
    {
      id: 'payments',
      icon: CreditCard,
      label: 'PAYMENTS',
      hasArrow: false,
      subItems: [
        { id: 'gift-cards', label: 'Gift Cards', value: '₹0' },
        { id: 'saved-upi', label: 'Saved UPI' },
        { id: 'saved-cards', label: 'Saved Cards' }
      ]
    },
    {
      id: 'stuff',
      icon: Package,
      label: 'MY STUFF',
      hasArrow: false,
      subItems: [
        { id: 'coupons', label: 'My Coupons' },
        { id: 'reviews', label: 'My Reviews & Ratings' },
        { id: 'notifications', label: 'All Notifications' },
        { id: 'wishlist', label: 'My Wishlist' }
      ]
    }
  ];

  const faqs = [
    {
      question: "What happens when I update my email address or mobile number?",
      answer: "Your login credentials will be updated immediately. You'll receive all account-related communications on your new email address or mobile number going forward."
    },
    {
      question: "When will my Khizr account reflect the new contact details?",
      answer: "Changes take effect as soon as you save them. If email verification is required, the update completes once you confirm the verification link sent to your new address."
    },
    {
      question: "Will my order history be preserved after updating my details?",
      answer: "Yes. Updating your email or mobile number does not affect your account history. Your orders, saved addresses, and preferences remain fully intact."
    },
    {
      question: "How do I change my display name on Khizr?",
      answer: "Click the Edit button in the Personal Information section above, update your first and last name, then click Save. Changes are reflected immediately across the platform."
    }
  ];

  const getInitials = () => {
    const first = personalInfo.firstName || profile?.first_name || '';
    const last = personalInfo.lastName || profile?.last_name || '';
    if (first && last) return `${first[0]}${last[0]}`.toUpperCase();
    if (first) return first[0].toUpperCase();
    return 'U';
  };

  const renderMainContent = () => {
    if (activeSection === 'profile') {
      return (
        <div className="space-y-8">
          {/* Personal Information Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
                {!isEditing.personal ? (
                  <button
                    onClick={() => toggleEdit('personal')}
                    className="flex items-center text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <Edit3 className="w-4 h-4 mr-1" />
                    Edit
                  </button>
                ) : (
                  <div className="flex space-x-4">
                    <button
                      onClick={() => handleSaveProfile('personal')}
                      disabled={isSaving}
                      className="flex items-center text-green-600 hover:text-green-700 font-medium disabled:opacity-50"
                    >
                      <Save className="w-4 h-4 mr-1" />
                      Save
                    </button>
                    <button
                      onClick={() => toggleEdit('personal')}
                      className="flex items-center text-red-600 hover:text-red-700 font-medium"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                  <input
                    type="text"
                    placeholder="First Name"
                    value={personalInfo.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    disabled={!isEditing.personal}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    placeholder="Last Name"
                    value={personalInfo.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    disabled={!isEditing.personal}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Your Gender</label>
                <div className="flex space-x-6">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={personalInfo.gender === 'male'}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      disabled={!isEditing.personal}
                      className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-gray-700">Male</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={personalInfo.gender === 'female'}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      disabled={!isEditing.personal}
                      className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-gray-700">Female</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Email Address Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Email Address</h2>
                {!isEditing.email ? (
                  <button
                    onClick={() => toggleEdit('email')}
                    className="flex items-center text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <Edit3 className="w-4 h-4 mr-1" />
                    Edit
                  </button>
                ) : (
                  <div className="flex space-x-4">
                    <button
                      onClick={() => handleSaveProfile('email')}
                      disabled={isSaving}
                      className="flex items-center text-green-600 hover:text-green-700 font-medium disabled:opacity-50"
                    >
                      <Save className="w-4 h-4 mr-1" />
                      Save
                    </button>
                    <button
                      onClick={() => toggleEdit('email')}
                      className="flex items-center text-red-600 hover:text-red-700 font-medium"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="p-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="Email Address"
                value={personalInfo.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                disabled={!isEditing.email}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
          </div>

          {/* Mobile Number Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Mobile Number</h2>
                {!isEditing.mobile ? (
                  <button
                    onClick={() => toggleEdit('mobile')}
                    className="flex items-center text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <Edit3 className="w-4 h-4 mr-1" />
                    Edit
                  </button>
                ) : (
                  <div className="flex space-x-4">
                    <button
                      onClick={() => handleSaveProfile('mobile')}
                      disabled={isSaving}
                      className="flex items-center text-green-600 hover:text-green-700 font-medium disabled:opacity-50"
                    >
                      <Save className="w-4 h-4 mr-1" />
                      Save
                    </button>
                    <button
                      onClick={() => toggleEdit('mobile')}
                      className="flex items-center text-red-600 hover:text-red-700 font-medium"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="p-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
              <input
                type="tel"
                value={personalInfo.mobile}
                onChange={(e) => handleInputChange('mobile', e.target.value)}
                className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${!isEditing.mobile ? 'bg-gray-50 text-gray-500' : 'bg-white'}`}
                readOnly={!isEditing.mobile}
              />
            </div>
          </div>

          {/* FAQs Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Frequently Asked Questions</h2>
            </div>
            <div className="p-6 space-y-6">
              {faqs.map((faq, index) => (
                <div key={index} className="space-y-2 pb-5 border-b border-gray-100 last:border-b-0 last:pb-0">
                  <h3 className="font-semibold text-gray-900">{faq.question}</h3>
                  <p className="text-gray-600 leading-relaxed text-sm">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }
    else if (activeSection === 'gift-cards') {
      return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Gift Cards</h2>
          <FlipGiftCard/>
        </div>
      );
    }
    else if (activeSection === 'saved-upi') {
      return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <FlipUpiFaq/>
        </div>
      );
    }
    else if (activeSection === 'saved-cards') {
      return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <ManageSavedCardsFAQ/>
        </div>
      );
    }
    else if (activeSection === 'addresses') {
      return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <AddressManagement/>
        </div>
      );
    }
    else if (activeSection === 'pan') {
      return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <PANCardForm/>
        </div>
      );
    }
    else if (activeSection === 'coupons') {
      return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <CouponPage/>
        </div>
      );
    }
    else if (activeSection === 'reviews') {
      return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <NoReviewsPage/>
        </div>
      );
    }
    else if (activeSection === 'notifications') {
      return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <AllCaughtUpPage/>
        </div>
      );
    }
    else if (activeSection === 'wishlist') {
      return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <WishlistPage/>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 right-4 z-50 px-5 py-3 rounded-lg shadow-lg text-white text-sm font-medium transition-all duration-300 ${
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Profile Header with gradient */}
              <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center ring-2 ring-white/40 flex-shrink-0">
                    <span className="text-2xl font-bold text-white">{getInitials()}</span>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-white truncate">
                      {profile?.first_name
                        ? `${profile.first_name}${profile.last_name ? ' ' + profile.last_name : ''}`
                        : 'My Account'}
                    </h2>
                    <p className="text-blue-200 text-sm truncate mt-0.5">{profile?.email || 'Welcome back'}</p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <nav className="py-2">
                {sidebarItems.map((item) => (
                  <div key={item.id} className="mb-1">
                    <button
                      onClick={() => handleSidebarClick(item.id)}
                      className={`w-full flex items-center justify-between px-5 py-3.5 text-sm font-semibold tracking-wide hover:bg-blue-50 hover:text-blue-700 transition-all ${
                        activeSection === item.id
                          ? 'text-blue-700 bg-blue-50 border-l-4 border-blue-600'
                          : 'text-gray-600 border-l-4 border-transparent'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <item.icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </div>
                      {item.hasArrow && <ChevronRight className="w-4 h-4 text-gray-400" />}
                    </button>

                    {/* Sub-items */}
                    {item.subItems && (
                      <div className="ml-8 pl-4 border-l-2 border-gray-100">
                        {item.subItems.map((subItem) => (
                          <button
                            key={subItem.id}
                            onClick={() => setActiveSection(subItem.id)}
                            className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-all rounded-lg mx-1 my-0.5 ${
                              activeSection === subItem.id
                                ? 'text-blue-700 bg-blue-50 font-semibold'
                                : 'text-gray-600 hover:text-blue-700 hover:bg-gray-50'
                            }`}
                          >
                            <span>{subItem.label}</span>
                            {'value' in subItem && subItem.value && (
                              <span className="text-green-600 font-semibold text-xs">{subItem.value}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                <div className="border-t border-gray-100 mt-2 pt-2">
                  {/* Quick Links */}
                  <div className="px-5 py-3">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Quick Links</p>
                    <div className="space-y-1">
                      <button
                        onClick={() => router.push('/orders')}
                        className="w-full flex items-center text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-2 py-2 rounded-lg transition-all"
                      >
                        <Package className="w-4 h-4 mr-2 flex-shrink-0" />
                        Track Order
                      </button>
                      <button
                        onClick={() =>
                          showToast('Need help? Contact us at support@khizr.com or call +91-XXXXXXXXXX', 'success')
                        }
                        className="w-full flex items-center text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-2 py-2 rounded-lg transition-all"
                      >
                        <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
                        Help Center
                      </button>
                    </div>
                  </div>

                  {/* Logout */}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-5 py-3.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors border-l-4 border-transparent"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </button>
                </div>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-1">My Account</h1>
              <p className="text-gray-500 text-sm">Manage your account settings and preferences</p>
            </div>
            {renderMainContent()}
          </div>
        </div>
      </div>
      <WebFooter />
    </div>
  );
};

export default ProfilePage;