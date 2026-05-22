import React from 'react';

const ManageSavedCardsFAQ = () => {
  return (
    <div className="bg-gray-100 p-6 rounded-lg max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-800 mb-8">
        Manage Saved Cards
      </h1>
      
      <div className="space-y-6">
        <h2 className="text-xl font-medium text-gray-800 mb-4">FAQs</h2>
        
        <div className="space-y-6">
          {/* FAQ Item 1 */}
          <div>
            <h3 className="font-medium text-gray-800 mb-2">
              Why is my card being tokenised?
            </h3>
            <p className="text-gray-700 leading-relaxed">
              As per the new RBI guidelines to make card data more secure, merchants like Khizr cannot store the card details of users. As an alternative, RBI has authorised card networks and card issuers to offer card tokenisation services, which means the replacement of actual credit and debit card details with an alternate code called "token". The user can either choose to tokenise their card by giving consent for future transactions or choose to continue without tokenisation.
            </p>
          </div>

          {/* FAQ Item 2 */}
          <div>
            <h3 className="font-medium text-gray-800 mb-2">
              What is a token?
            </h3>
            <p className="text-gray-700 leading-relaxed">
              A token is generated when a user gives consent to Khizr to tokenise their card. A token is a unique value for a combination of card, token requestor (Khizr is a token requestor & accepts request from the customer for tokenisation of a card and passes it onto the card network to issue a corresponding token) and device. The token does not contain any personal information linked to your card and is generated only when a customer uses a new card for a successful transaction on Khizr.
            </p>
          </div>

          {/* FAQ Item 3 */}
          <div>
            <h3 className="font-medium text-gray-800 mb-2">
              Is it safe to tokenise my card?
            </h3>
            <p className="text-gray-700 leading-relaxed">
              Yes. A tokenised card transaction is considered safer as the actual card details are not shared with Khizr during transaction processing. Card information is stored with the authorised card networks or card issuers only and Khizr does not store your 16-digit card number.
            </p>
          </div>

          {/* FAQ Item 4 */}
          <div>
            <h3 className="font-medium text-gray-800 mb-2">
              Is tokenisation of card mandatory?
            </h3>
            <p className="text-gray-700 leading-relaxed">
              No, customer can choose whether or not to tokenise their card.
            </p>
          </div>

          {/* FAQ Item 5 */}
          <div>
            <h3 className="font-medium text-gray-800 mb-2">
              What happens if I don't give consent to secure my card?
            </h3>
            <p className="text-gray-700 leading-relaxed">
              If you don't give consent to tokenise your card, you need to enter your card details for every transaction as stipulated under the RBI guidelines.
            </p>
          </div>
        </div>

        {/* View all FAQs link */}
        <div className="mt-8">
          <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center">
            View all FAQs
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageSavedCardsFAQ;