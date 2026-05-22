'use client';
import React, { useState } from 'react';
import { MapPin, Edit, Trash2, Plus } from 'lucide-react';

interface Address {
  id: string;
  name: string;
  mobile: string;
  pincode: string;
  locality: string;
  address: string;
  city: string;
  state: string;
  landmark?: string;
  alternateMobile?: string;
  type: 'Home' | 'Work';
}

const AddressManagement = () => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Address>({ // Initialize with an empty ID, will be generated on save
    id: '', 
    name: '',
    mobile: '',
    pincode: '',
    locality: '',
    address: '',
    city: '',
    state: '',
    landmark: '',
    alternateMobile: '',
    type: 'Home' as const
  });
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null); // To keep track of the address being edited

  const states = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTypeChange = (type: 'Home' | 'Work') => {
    setFormData(prev => ({
      ...prev,
      type
    }));
  };

  const handleSave = () => {
    if (formData.name && formData.mobile && formData.pincode && formData.locality &&
        formData.address && formData.city && formData.state) {
      if (editingAddressId) {
        // Update existing address
        setAddresses(prev => prev.map(addr =>
          addr.id === editingAddressId ? { ...formData, id: editingAddressId } : addr
        ));
        setEditingAddressId(null); // Clear editing state
      } else {
        // Add new address
        const newAddress: Address = {
          ...formData,
          id: Date.now().toString(), // Generate a unique ID
        };
        setAddresses(prev => [...prev, newAddress]);
      }
      resetForm();
      setShowForm(false);
    } else {
        alert('Please fill in all required fields (Name, Mobile, Pincode, Locality, Address, City, State).');
    }
  };

  const handleEdit = (id: string) => {
    const addressToEdit = addresses.find(addr => addr.id === id);
    if (addressToEdit) {
      setFormData(addressToEdit);
      setEditingAddressId(id);
      setShowForm(true);
    }
  };

  const handleDelete = (id: string) => {
    setAddresses(prev => prev.filter(addr => addr.id !== id));
    if (editingAddressId === id) { // If currently editing address is deleted
        resetForm();
        setShowForm(false);
        setEditingAddressId(null);
    }
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
    setEditingAddressId(null);
  };

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      mobile: '',
      pincode: '',
      locality: '',
      address: '',
      city: '',
      state: '',
      landmark: '',
      alternateMobile: '',
      type: 'Home'
    });
  };

  const useCurrentLocation = () => {
    // Placeholder for geolocation functionality
    alert('Location feature would integrate with browser geolocation API');
  };

  // Empty state when no addresses
  if (addresses.length === 0 && !showForm) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="mb-8">
            <div className="relative inline-block">
              {/* This is a purely decorative SVG-like drawing, it doesn't need to be dynamic */}
              <div className="w-32 h-20 bg-red-500 rounded-lg relative">
                <div className="absolute top-2 left-2 w-2 h-8 bg-yellow-400 rounded"></div>
                <div className="absolute top-4 left-6 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                </div>
                <div className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded transform rotate-12">
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-600"></div>
                </div>
              </div>
              <div className="absolute -bottom-2 -left-4 w-8 h-8 bg-red-400 transform rotate-45"></div>
              <div className="absolute -bottom-2 left-4 w-6 h-6 bg-yellow-400 transform rotate-45"></div>
              <div className="absolute -top-2 right-8 w-16 h-12 bg-yellow-400 rounded"></div>
              <div className="absolute -top-1 right-10 w-3 h-3 bg-blue-500 rounded-full"></div>
            </div>
          </div>
          
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            No Addresses found in your account
          </h2>
          <p className="text-gray-600 mb-8">Add a delivery address.</p>
          
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-8 rounded-lg transition-colors"
          >
            ADD ADDRESSES
          </button>
        </div>
      </div>
    );
  }

  // Form state
  if (showForm) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-semibold text-gray-800 mb-6">Manage Addresses</h1>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-medium text-blue-600 mb-6">
              {editingAddressId ? 'EDIT ADDRESS' : 'ADD A NEW ADDRESS'}
            </h2>
            
            <button
              onClick={useCurrentLocation}
              className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg mb-6 flex items-center gap-2"
            >
              <MapPin size={16} />
              Use my current location
            </button>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleInputChange}
                placeholder="10-digit mobile number"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={10}
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleInputChange}
                placeholder="Pincode"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={6}
                required
              />
              <input
                type="text"
                name="locality"
                value={formData.locality}
                onChange={handleInputChange}
                placeholder="Locality"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div className="mb-4">
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Address (Area and Street)"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                placeholder="City/District/Town"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <select
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">--Select State--</option>
                {states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <input
                type="text"
                name="landmark"
                value={formData.landmark}
                onChange={handleInputChange}
                placeholder="Landmark (Optional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="tel"
                name="alternateMobile"
                value={formData.alternateMobile}
                onChange={handleInputChange}
                placeholder="Alternate Phone (Optional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={10}
              />
            </div>
            
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700 mb-3">Address Type</p>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    checked={formData.type === 'Home'}
                    onChange={() => handleTypeChange('Home')}
                    className="mr-2"
                  />
                  Home
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    checked={formData.type === 'Work'}
                    onChange={() => handleTypeChange('Work')}
                    className="mr-2"
                  />
                  Work
                </label>
              </div>
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={handleSave}
                className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-8 rounded-lg"
              >
                {editingAddressId ? 'UPDATE' : 'SAVE'}
              </button>
              <button
                onClick={handleCancel}
                className="text-blue-500 hover:text-blue-600 font-medium py-2 px-4"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // List of addresses
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">Manage Addresses</h1>
          <button
            onClick={() => {
                setShowForm(true);
                resetForm(); // Ensure form is clear when adding a new address
            }}
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2"
          >
            <Plus size={16} />
            ADD NEW ADDRESS
          </button>
        </div>
        
        <div className="space-y-4">
          {addresses.map((address) => (
            <div key={address.id} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm font-medium">
                      {address.type}
                    </span>
                    <h3 className="font-semibold text-gray-800">{address.name}</h3>
                  </div>
                  
                  <div className="text-gray-700 mb-2">
                    <p>{address.address}</p>
                    <p>{address.locality}, {address.city}</p>
                    <p>{address.state} - {address.pincode}</p>
                    {address.landmark && <p>Near: {address.landmark}</p>}
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    <p>Mobile: {address.mobile}</p>
                    {address.alternateMobile && <p>Alternate: {address.alternateMobile}</p>}
                  </div>
                </div>
                
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEdit(address.id)}
                    className="text-blue-500 hover:text-blue-600 p-1"
                  >
                    <Edit size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(address.id)}
                    className="text-red-500 hover:text-red-600 p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AddressManagement;