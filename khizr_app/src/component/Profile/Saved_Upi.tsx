
'use client';
import React from 'react';
import { ChevronRight } from 'lucide-react';

const FlipUpiFaq = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-gray-600 text-sm mb-4">No VPAs saved to be shown</h2>
      </div>

      {/* FAQs Section */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">FAQs</h3>

        {/* FAQ Item 1 */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-800">
            Why is my UPI being saved on Khizr?
          </h4>
          <p className="text-gray-700 text-sm leading-relaxed">
            It's quicker. You can save the hassle of typing in the complete UPI information every time you shop at Khizr by saving your UPI details. You can{' '}
            <span className="text-blue-600 underline cursor-pointer">
              make your payment by selecting the saved UPI ID
            </span>{' '}
            of your choice at checkout. While this is obviously faster, it is also very secure.
          </p>
        </div>

        {/* FAQ Item 2 */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-800">
            Is it safe to save my UPI on Khizr?
          </h4>
          <p className="text-gray-700 text-sm leading-relaxed">
            Absolutely. Your UPI ID information is 100 percent safe with us. UPI ID details are non PCI compliant and are non confidential data.
          </p>
        </div>

        {/* FAQ Item 3 */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-800">
            What all UPI information does Khizr store?
          </h4>
          <p className="text-gray-700 text-sm leading-relaxed">
            Khizr only stores UPI ID and payment provider details. We do not store UPI PIN/MPIN.
          </p>
        </div>

        {/* FAQ Item 4 */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-800">
            Can I delete my saved UPI?
          </h4>
          <p className="text-gray-700 text-sm leading-relaxed">
            Yes, you can delete your UPI ID at any given time.
          </p>
        </div>

        {/* View all FAQs link */}
        <div className="pt-4">
          <button className="flex items-center text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors">
            View all FAQs
            <ChevronRight className="ml-1 w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlipUpiFaq;