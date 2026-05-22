import React from 'react';

const AllCaughtUpPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      {/* Illustration Container */}
      <div className="relative mb-8">
        {/* Laptop illustration */}
        <div className="relative">
          {/* Main laptop body */}
          <div className="relative w-48 h-32 bg-gray-200 rounded-lg shadow-xl mx-auto">
            {/* Screen */}
            <div className="absolute inset-x-2 inset-y-2 bg-white rounded-md flex items-center justify-center">
              {/* Envelope icon */}
              <svg
                className="w-16 h-16 text-blue-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8m-2 4v7a2 2 0 01-2 2H5a2 2 0 01-2-2v-7m18 0V6a2 2 0 00-2-2H5a2 2 0 00-2 2v2"
                ></path>
                {/* Checkmark */}
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 11.5l3 3 7-7"
                  className="text-blue-600"
                ></path>
              </svg>
            </div>
          </div>
          {/* Laptop base */}
          <div className="w-56 h-4 bg-gray-300 rounded-b-lg mx-auto -mt-2"></div>
        </div>

        {/* Floating elements */}
        {/* Red Balloon */}
        <div className="absolute -top-10 left-1/4 transform -translate-x-1/2">
          <div className="w-10 h-10 bg-red-500 rounded-full"></div>
          <div className="w-px h-10 bg-gray-400 mx-auto"></div>
        </div>
        {/* Yellow Ribbon */}
        <div className="absolute top-10 left-1/4 transform -translate-x-1/2 rotate-45">
          <div className="w-8 h-8 bg-yellow-400"></div>
        </div>
        {/* Blue Triangle (left) */}
        <div className="absolute bottom-0 left-1/4 transform -translate-x-1/2 -rotate-45">
          <div className="w-0 h-0 border-l-[20px] border-r-[20px] border-b-[30px] border-l-transparent border-r-transparent border-b-blue-500"></div>
        </div>
        {/* Red Gift Box */}
        <div className="absolute -bottom-4 right-1/4 transform translate-x-1/2">
          <div className="w-12 h-12 bg-red-600 rounded-md">
            <div className="w-full h-4 bg-red-700 absolute top-1/2 transform -translate-y-1/2"></div>
            <div className="w-4 h-full bg-red-700 absolute left-1/2 transform -translate-x-1/2"></div>
          </div>
        </div>
        {/* Confetti - small circles and triangles */}
        <div className="absolute top-1/3 left-1/2 -ml-20">
          <div className="w-2 h-2 bg-red-400 rounded-full absolute -top-4 left-0"></div>
          <div className="w-2 h-2 bg-blue-400 rounded-full absolute -top-2 left-8"></div>
          <div className="w-2 h-2 bg-yellow-400 rounded-full absolute top-0 left-4"></div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-red-400 absolute top-6 left-12 transform rotate-12"></div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-yellow-400 absolute -top-8 left-16 transform -rotate-12"></div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-blue-400 absolute top-4 left-18 transform rotate-45"></div>
        </div>
        <div className="absolute top-1/3 right-1/2 ml-20">
          <div className="w-2 h-2 bg-red-400 rounded-full absolute -top-4 right-0"></div>
          <div className="w-2 h-2 bg-blue-400 rounded-full absolute -top-2 right-8"></div>
          <div className="w-2 h-2 bg-yellow-400 rounded-full absolute top-0 right-4"></div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-red-400 absolute top-6 right-12 transform rotate-12"></div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-yellow-400 absolute -top-8 right-16 transform -rotate-12"></div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-blue-400 absolute top-4 right-18 transform rotate-45"></div>
        </div>
      </div>

      {/* Text content */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold text-gray-800">
          All caught up!
        </h2>
        <p className="text-gray-600 text-base">
          There are no new notifications for you.
        </p>
      </div>
    </div>
  );
};

export default AllCaughtUpPage;