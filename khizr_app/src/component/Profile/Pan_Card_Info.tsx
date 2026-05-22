'use client';
import React, { useState } from 'react';

const PANCardForm = () => {
  const [panNumber, setPanNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAgreed, setIsAgreed] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'image/jpeg') {
      setSelectedFile(file);
    } else {
      alert('Please select a JPEG file only.');
      event.target.value = '';
    }
  };

  const handleSubmit = () => {
    if (!panNumber || !fullName || !selectedFile || !isAgreed) {
      alert('Please fill all fields and agree to the terms.');
      return;
    }
    console.log('Form submitted:', { panNumber, fullName, selectedFile, isAgreed });
    alert('PAN Card information uploaded successfully!');
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">PAN Card Information</h2>
      
      <div className="space-y-4">
        {/* PAN Card Number Input */}
        <div>
          <input
            type="text"
            placeholder="PAN Card Number"
            value={panNumber}
            onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
            className="w-full px-3 py-3 border border-blue-300 rounded focus:outline-none focus:border-blue-500 text-gray-700"
            maxLength={10}
          />
        </div>

        {/* Full Name Input */}
        <div>
          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3 py-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-gray-700"
          />
        </div>

        {/* File Upload */}
        <div>
          <label className="block text-sm text-gray-600 mb-2">
            Upload PAN Card (Only JPEG file is allowed)
          </label>
          <input
            type="file"
            accept=".jpeg,.jpg"
            onChange={handleFileChange}
            className="w-full px-3 py-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500 text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        {/* Agreement Checkbox */}
        <div className="flex items-start space-x-3 mt-6">
          <input
            type="checkbox"
            id="agreement"
            checked={isAgreed}
            onChange={(e) => setIsAgreed(e.target.checked)}
            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="agreement" className="text-sm text-gray-700 leading-relaxed">
            I do hereby declare that PAN furnished/stated above is correct and belongs to me, registered as an account holder with www.khizr.com. I further declare that I shall solely be held responsible for the consequences, in case of any false PAN declaration.
          </label>
        </div>

        {/* Upload Button */}
        <button
          onClick={handleSubmit}
          className="w-24 mt-6 px-6 py-3 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          UPLOAD
        </button>
      </div>

      {/* Terms & Conditions Link */}
      <div className="mt-8">
        <button className="text-blue-600 hover:text-blue-800 underline text-sm">
          Read Terms & Conditions of PAN Card Information
        </button>
      </div>
    </div>
  );
};

export default PANCardForm;