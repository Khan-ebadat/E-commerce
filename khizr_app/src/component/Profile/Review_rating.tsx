import React from 'react';

const NoReviewsPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center max-w-md mx-auto">
        {/* Illustration Container */}
        <div className="relative mb-8">
          {/* Colorful triangular shapes */}
          <div className="relative inline-block">
            {/* Left triangles */}
            <div className="absolute -left-16 top-8">
              <div className="w-0 h-0 border-l-8 border-r-8 border-b-12 border-l-transparent border-r-transparent border-b-red-500"></div>
            </div>
            <div className="absolute -left-8 top-12">
              <div className="w-0 h-0 border-l-6 border-r-6 border-b-10 border-l-transparent border-r-transparent border-b-yellow-400"></div>
            </div>

            {/* Right triangles */}
            <div className="absolute -right-16 top-8">
              <div className="w-0 h-0 border-l-8 border-r-8 border-b-12 border-l-transparent border-r-transparent border-b-blue-500"></div>
            </div>
            <div className="absolute -right-8 top-12">
              <div className="w-0 h-0 border-l-6 border-r-6 border-b-10 border-l-transparent border-r-transparent border-b-blue-400"></div>
            </div>

            {/* Laptop illustration */}
            <div className="relative">
              {/* Laptop screen */}
              <div className="bg-gray-800 rounded-t-lg p-1 w-32 h-20 mx-auto">
                <div className="bg-gray-200 rounded-sm w-full h-full flex items-center justify-center">
                  {/* Exclamation mark */}
                  <div className="text-red-500 text-2xl font-bold">!</div>
                </div>
              </div>

              {/* Laptop base */}
              <div className="bg-gray-700 rounded-b-lg w-36 h-2 mx-auto relative">
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-4 h-1 bg-gray-600 rounded-b"></div>
              </div>

              {/* Shadow */}
              <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-40 h-4 bg-gray-300 rounded-full opacity-30 blur-sm"></div>
            </div>
          </div>
        </div>

        {/* Text content */}
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold text-gray-800">
            No Reviews & Ratings Yet
          </h2>
          <p className="text-gray-600 text-base">
            It looks like there are no reviews or ratings for this product. Be the first to share your experience!
          </p>
          {/* You might add a button here to encourage users to add a review */}
          {/* <button className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition">
            Add Your Review
          </button> */}
        </div>
      </div>
    </div>
  );
};

export default NoReviewsPage;