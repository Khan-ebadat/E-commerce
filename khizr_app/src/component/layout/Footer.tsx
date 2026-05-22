'use client';
import React, { useState } from 'react';

// Footer component with client-side navigation (no Next.js router)
const Footer = () => {
    // Get current path to determine active link
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

    const navigateTo = (path: string) => {
        if (typeof window !== 'undefined') {
            window.location.href = path;
        }
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg p-4 flex justify-around items-center border-t border-gray-200 z-50">
            <button
                className={`flex flex-col items-center ${currentPath === '/' ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
                onClick={() => navigateTo('/home')}
            >
                <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"></path>
                </svg>
                <span className="text-xs mt-1">Home</span>
            </button>
            <button
                className={`flex flex-col items-center ${currentPath === '/categories' ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
                onClick={() => navigateTo('/categories')}
            >
                <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"></path>
                </svg>
                <span className="text-xs mt-1">Categories</span>
            </button>
            <button
                className={`flex flex-col items-center ${currentPath === '/orders' ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
                onClick={() => navigateTo('/orders')}
            >
                <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path d="M17 18H7V6h10v12zm-3.5-9c.83 0 1.5-.67 1.5-1.5S13.33 6 12.5 6 11 6.67 11 7.5s.67 1.5 1.5 1.5z"></path>
                </svg>
                <span className="text-xs mt-1">Orders</span>
            </button>
            <button
                className={`flex flex-col items-center ${currentPath === '/profile' ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
                onClick={() => navigateTo('/profile')}
            >
                <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path>
                </svg>
                <span className="text-xs mt-1">Profile</span>
            </button>
        </div>
    )
}

export default Footer;
