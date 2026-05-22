'use client';
import React, { useState } from 'react';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import OtpScreen from '../otpscreen/otp';

// Splash Screen Component
const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
  React.useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-white tracking-wider">
          Khizr Ecommerce.
        </h1>
        <p className="text-blue-100 mt-2 text-lg md:text-xl">Hii User</p>
      </div>
    </div>
  );
};

// Login Screen Component
const LoginScreen = ({
  onOtpScreen,
}: {
  onOtpScreen: (phoneNumber: string) => void;
}) => {
  const [phoneNumber, setPhoneNumber] = useState<string>('');

  const handleContinue = () => {
    if (phoneNumber && phoneNumber.replace(/\D/g, '').length > 5) {
      onOtpScreen(phoneNumber);
    } else {
      alert('Please enter a valid phone number');
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      {/* Left side - Desktop only brand section */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 items-center justify-center">
        <div className="text-center px-8">
          <h1 className="text-5xl font-bold text-white tracking-wider mb-4">
            Khizr Ecommerce.
          </h1>
          <p className="text-blue-100 text-xl mb-8">
            Welcome back to your shopping destination
          </p>
          <div className="space-y-4 text-blue-100">
            <div className="flex items-center justify-center space-x-3">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <p>Secure & Fast Login</p>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <p>Premium Shopping Experience</p>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <p>Trusted by Thousands</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Form section (mobile: full width, desktop: half width) */}
      <div className="flex-1 md:w-1/2 flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 md:px-12">
          <div className="w-full max-w-md md:max-w-lg">
            <div className="text-center mb-8">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                Login to Khizr Ecomm
              </h1>
              <p className="text-gray-600 md:text-lg">
                Please enter your phone number to continue
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 md:text-base">
                  Phone Number
                </label>
                <PhoneInput
                  international
                  defaultCountry="US"
                  value={phoneNumber}
                  onChange={(value) => setPhoneNumber(value || '')}
                  className="text-black w-full px-4 py-3 md:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 md:text-lg"
                />
              </div>

              <div className="text-center">
                <p className="text-sm md:text-base text-gray-600">
                  We need to verify your number to start.{' '}
                  <span className="text-blue-600 font-medium hover:text-blue-700 cursor-pointer">
                    Terms & Conditions
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Button section */}
        <div className="p-6 w-full max-w-md md:max-w-lg mx-auto">
          <button
            onClick={handleContinue}
            className="w-full bg-blue-600 text-white py-4 md:py-5 rounded-lg font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors md:text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Continue to Login
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Component
const ShoplyLoginPWA = () => {
  const [currentScreen, setCurrentScreen] = useState<
    'splash' | 'login' | 'otp'
  >('splash');
  const [phoneNumber, setPhoneNumber] = useState<string>('');

  if (currentScreen === 'splash') {
    return <SplashScreen onComplete={() => setCurrentScreen('login')} />;
  }

  if (currentScreen === 'otp') {
    return (
      <OtpScreen
        phoneNumber={phoneNumber}
        onBack={() => setCurrentScreen('login')}
        onVerify={() => alert('Login successful!')}
      />
    );
  }

  return (
    <LoginScreen
      onOtpScreen={(phone) => {
        setPhoneNumber(phone);
        setCurrentScreen('otp');
      }}
    />
  );
};

export default ShoplyLoginPWA;