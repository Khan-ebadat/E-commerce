'use client';
import React, { useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';

const FlipGiftCard = () => {
  const [activeTab, setActiveTab] = useState('personal');
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    cardValue: '',
    numberOfCards: '1',
    gifterName: '',
    message: ''
  });
  const [showFAQs, setShowFAQs] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold text-gray-800">Khizr Gift Card</h1>
          <div className="flex gap-4">
            <button className="text-blue-600 hover:text-blue-800 font-medium">
              Buy a Gift Card
            </button>
            <button className="text-blue-600 hover:text-blue-800 font-medium">
              Check Gift Card Balance
            </button>
          </div>
        </div>
        
        <div className="mt-6 border-2 border-dashed border-blue-300 rounded-lg p-4 text-center">
          <Plus className="w-6 h-6 text-blue-600 mx-auto mb-2" />
          <span className="text-blue-600 font-medium">ADD A GIFT CARD</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Buy a Khizr Gift Card</h2>
            <div className="text-sm text-gray-500">
              Issued by <span className="text-red-600 font-semibold">Qwikcilver</span>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b mb-6">
            <button
              onClick={() => setActiveTab('personal')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'personal'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              PERSONAL GIFT CARDS
            </button>
            <button
              onClick={() => setActiveTab('corporate')}
              className={`px-4 py-2 font-medium ml-8 ${
                activeTab === 'corporate'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              CORPORATE REQUIREMENTS
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <div className="space-y-4">
              <div>
                <input
                  type="email"
                  placeholder="Receiver's Email ID *"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <input
                  type="text"
                  placeholder="Receiver's Name *"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <select
                    value={formData.cardValue}
                    onChange={(e) => handleInputChange('cardValue', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white"
                  >
                    <option value="">Select</option>
                    <option value="100">₹100</option>
                    <option value="250">₹250</option>
                    <option value="500">₹500</option>
                    <option value="1000">₹1000</option>
                    <option value="2000">₹2000</option>
                    <option value="5000">₹5000</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">Card Value in ₹</span>
                </div>

                <div>
                  <div className="text-sm text-gray-500 mb-1">No of Cards</div>
                  <input
                    type="number"
                    value={formData.numberOfCards}
                    onChange={(e) => handleInputChange('numberOfCards', e.target.value)}
                    min="1"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <input
                  type="text"
                  placeholder="Gifter's Name (Optional)"
                  value={formData.gifterName}
                  onChange={(e) => handleInputChange('gifterName', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <textarea
                  placeholder="Write a message (Optional, 100 characters)"
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  maxLength={100}
                  rows={3}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                />
              </div>

              <button className="flex items-center text-blue-600 hover:text-blue-800 font-medium">
                <Plus className="w-4 h-4 mr-2" />
                Buy Another Gift Card
              </button>
            </div>

            {/* Gift Card Preview */}
            <div className="flex justify-center">
              <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-6 text-white w-80 h-48 relative overflow-hidden">
                <div className="absolute top-4 right-4">
                  <div className="bg-yellow-400 text-black px-2 py-1 rounded text-xs font-bold">
                    Khizr
                  </div>
                </div>
                
                <div className="mt-8">
                  <div className="text-sm opacity-80">Gift Card Value</div>
                  <div className="text-3xl font-bold">₹{formData.cardValue || '0'}</div>
                </div>

                {/* Decorative gift boxes */}
                <div className="absolute bottom-0 left-0 right-0 flex justify-center">
                  <div className="flex space-x-2 opacity-80">
                    <div className="w-8 h-8 bg-red-400 rounded"></div>
                    <div className="w-8 h-8 bg-orange-400 rounded"></div>
                    <div className="w-8 h-8 bg-green-400 rounded"></div>
                    <div className="w-8 h-8 bg-pink-400 rounded"></div>
                    <div className="w-8 h-8 bg-yellow-400 rounded"></div>
                    <div className="w-8 h-8 bg-purple-400 rounded"></div>
                    <div className="w-8 h-8 bg-blue-400 rounded"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Buy Button */}
          <div className="mt-8">
            <button className="bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 px-8 rounded-lg transition duration-200">
              BUY GIFT CARD FOR ₹{formData.cardValue || '0'}
            </button>
          </div>
        </div>

        {/* FAQs Section */}
        <div className="border-t border-gray-200 p-6">
          <button
            onClick={() => setShowFAQs(!showFAQs)}
            className="flex items-center justify-between w-full text-left"
          >
            <h3 className="text-lg font-semibold text-gray-800">FAQs</h3>
            <ChevronDown className={`w-5 h-5 transform transition-transform ${showFAQs ? 'rotate-180' : ''}`} />
          </button>

          {showFAQs && (
            <div className="mt-6 space-y-6">
              <div>
                <h4 className="font-medium text-gray-800 mb-3">How do I buy / gift a Khizr Gift Card?</h4>
                <ul className="space-y-2 text-gray-600 text-sm">
                  <li>• Enter the name and email address of the person you want to send the Khizr Gift Card to.</li>
                  <li>• Select the value of the card you would like to purchase, then click 'Proceed To Pay'.</li>
                  <li>• You'll now see the payment options. You can pay by Credit Card / Debit Card / ATM Card / Netbanking. Proceed to pay using your preferred choice. If you need to make any changes to the Gift Card value, you can always click 'Edit' to modify it.</li>
                  <li>• Complete the checkout process to receive an email with the Gift Card details.</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-gray-800 mb-3">How do I pay with a Khizr Gift Card?</h4>
                <ul className="space-y-2 text-gray-600 text-sm">
                  <li>• Go to khizr.com and select the items you want to purchase. When you are ready to checkout, click 'Proceed To Pay'.</li>
                  <li>• Select the 'Pay By Gift Card' option.</li>
                  <li>• Enter your 16-digit gift card number and the corresponding 6-digit PIN number when prompted.</li>
                  <li>• If the Gift Card value doesn't cover your Order total, you will be prompted to select an additional payment method.</li>
                </ul>
                <p className="text-sm text-gray-600 mt-3">
                  <strong>NOTE:</strong> Funds will be deducted from your Khizr Gift Card when you place your order. In case of any adjustment or cancellation at a later stage, we will credit the refund back to your Gift Card.
                </p>
              </div>

              <div>
                <h4 className="font-medium text-gray-800 mb-3">Does my Khizr Gift Card expire?</h4>
                <p className="text-gray-600 text-sm">All Khizr Gift Cards expire 1 year from the date of their creation.</p>
              </div>

              <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">
                View all FAQs →
              </button>
            </div>
          )}
        </div>

        {/* Terms & Conditions */}
        <div className="border-t border-gray-200 p-6">
          <button
            onClick={() => setShowTerms(!showTerms)}
            className="flex items-center justify-between w-full text-left"
          >
            <h3 className="text-lg font-semibold text-gray-800">Terms & Conditions</h3>
            <ChevronDown className={`w-5 h-5 transform transition-transform ${showTerms ? 'rotate-180' : ''}`} />
          </button>

          {showTerms && (
            <div className="mt-6 space-y-4 text-sm text-gray-600">
              <ul className="space-y-3">
                <li>• Khizr Gift Cards ("GCs" or "Gift Cards") are issued by Qwikcilver Solutions Pvt. Ltd. ("Qwikcilver") which is a private limited company incorporated under the laws of India, and is authorized by the Reserve Bank of India ("RBI") to issue such Gift Cards.</li>
                <li>• The Gift Cards can be redeemed online against Sellers listed on www.khizr.com or Khizr Mobile App or Khizr m-site ("Platform") only.</li>
                <li>• Gift Cards can be purchased on www.khizr.com or Khizr Mobile App using the following payment modes only - Credit Card, Debit Card and Net Banking.</li>
                <li>• Gift Cards can be redeemed by selecting the payment mode as Gift Card.</li>
                <li>• Gift Cards cannot be used to purchase other Khizr Gift Cards or Khizr First subscriptions.</li>
                <li>• Gift Cards cannot be used to make bulk purchases on the Platform.</li>
                <li>• If the order value exceeds the Gift Card amount, the balance must be paid by Credit Card/Debit Card/Internet Banking. The Cash on Delivery payment option cannot be used to pay the balance amount.</li>
              </ul>

              <button className="text-blue-600 hover:text-blue-800 font-medium">
                View all T&Cs →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FlipGiftCard;