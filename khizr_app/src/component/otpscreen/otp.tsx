'use client';
import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

type OtpScreenProps = {
  phoneNumber: string;
  onBack: () => void;
  onVerify: () => void;
};

const OtpScreen = ({ phoneNumber, onBack, onVerify }: OtpScreenProps) => {
  const router = useRouter();
  const [otp, setOtp] = useState(['', '', '', '']);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-fill OTP after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setOtp(['1', '2', '3', '4']);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  // Auto-submit when OTP is complete
  useEffect(() => {
    if (otp.every(digit => digit !== '')) {
      const timer = setTimeout(() => {
        router.push('/home');
      }, 500); // Small delay for UX

      return () => clearTimeout(timer);
    }
  }, [otp, router]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto-focus next input
      if (value && index < 3) {
        const nextInput = document.querySelector<HTMLInputElement>(
          `input[data-index="${index + 1}"]`
        );
        nextInput?.focus();
      }
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.querySelector<HTMLInputElement>(
        `input[data-index="${index - 1}"]`
      );
      prevInput?.focus();
    }
  };

  const handleKeypadInput = (value: string) => {
    const emptyIndex = otp.findIndex(digit => digit === '');
    if (emptyIndex !== -1) {
      handleOtpChange(emptyIndex, value);
    }
  };

  const handleBackspace = () => {
    const lastFilledIndex = [...otp].reverse().findIndex(digit => digit !== '');
    if (lastFilledIndex !== -1) {
      const index = otp.length - 1 - lastFilledIndex;
      handleOtpChange(index, '');
      
      const input = document.querySelector<HTMLInputElement>(
        `input[data-index="${index}"]`
      );
      input?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row font-inter">
      {/* Left side - Desktop only brand section */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 items-center justify-center">
        <div className="text-center px-8">
          <div className="mb-8">
            <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <div className="text-4xl text-white">🔐</div>
            </div>
            <h1 className="text-4xl font-bold text-white tracking-wider mb-4">
              Secure Verification
            </h1>
            <p className="text-blue-100 text-lg mb-8">
              We've sent a verification code to your phone number
            </p>
          </div>
          
          <div className="space-y-4 text-blue-100">
            <div className="flex items-center justify-center space-x-3">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <p>SMS delivered instantly</p>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <p>Your data is encrypted</p>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <p>One-time verification</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Form section (mobile: full width, desktop: half width) */}
      <div className="flex-1 md:w-1/2 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-4 md:px-8 py-4 flex items-center">
          <button 
            onClick={onBack} 
            className="mr-4 rounded-full p-2 hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-lg md:text-xl font-semibold text-gray-900">Enter OTP</h1>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 md:px-12 py-8">
          <div className="w-full max-w-md md:max-w-lg">
            <div className="text-center mb-8 md:mb-12">
              <p className="text-gray-600 mb-2 md:text-lg">Please enter the OTP sent to</p>
              <p className="text-black font-medium md:text-lg">{phoneNumber}</p>
              <p className="text-sm text-gray-500 mt-4 md:text-base hidden md:block">
                Check your messages and enter the 4-digit code below
              </p>
            </div>

            {/* OTP Inputs */}
            <div className="flex justify-center space-x-4 md:space-x-6 mb-8 md:mb-12">
              {otp.map((digit, index) => (
                <div key={index} className="relative">
                  <input
                    data-index={index}
                    type="text"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className="w-16 h-16 md:w-20 md:h-20 text-center text-2xl md:text-3xl font-semibold border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black shadow-sm hover:shadow-md transition-shadow"
                    maxLength={1}
                  />
                </div>
              ))}
            </div>

            <div className="text-center mb-8 md:mb-12">
              <p className="text-gray-500 text-sm md:text-base mb-2 hidden md:block">
                Didn't receive the code?
              </p>
              <button className="text-blue-600 font-medium hover:text-blue-700 transition-colors md:text-lg">
                Resend OTP
              </button>
            </div>

            {/* Keypad - Mobile only, hidden on desktop */}
            <div ref={containerRef} className="mt-8 w-full md:hidden">
              <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleKeypadInput(num.toString())}
                    className="w-16 h-16 text-2xl font-medium text-gray-900 hover:bg-gray-100 active:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                  >
                    {num}
                  </button>
                ))}
                <div></div>
                <button
                  onClick={() => handleKeypadInput('0')}
                  className="w-16 h-16 text-2xl font-medium text-gray-900 hover:bg-gray-100 active:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  0
                </button>
                <button
                  onClick={handleBackspace}
                  className="w-16 h-16 text-xl font-medium text-gray-900 hover:bg-gray-100 active:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  ⌫
                </button>
              </div>
            </div>

            {/* Desktop Helper Text */}
            <div className="hidden md:block text-center text-gray-500 text-sm">
              <p>Use your keyboard to enter the verification code</p>
            </div>
          </div>
        </div>

        {/* Verify Button */}
        <div className="p-6 md:p-8 w-full max-w-md md:max-w-lg mx-auto">
          <button
            onClick={onVerify}
            className="w-full bg-blue-600 text-white py-4 md:py-5 rounded-lg font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-md hover:shadow-lg md:text-lg transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Verify OTP
          </button>
        </div>
      </div>
    </div>
  );
};

export default OtpScreen;