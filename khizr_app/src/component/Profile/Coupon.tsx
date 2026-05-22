import React from 'react';

const CouponPage = () => {
  const availableCoupons = [
    {
      id: 1,
      title: "Flat Rs.50 off",
      description: "On Orders Above Rs.799",
      validTill: "11:59 PM, 31 Aug",
      validDate: "Valid till 31 Aug, 2025"
    },
    {
      id: 2,
      title: "Flat Rs.50 off",
      description: "On Orders Above Rs.699",
      validTill: "11:59 PM, 31 Aug",
      validDate: "Valid till 31 Aug, 2025"
    },
    {
      id: 3,
      title: "Flat Rs.50 off",
      description: "On Orders Above Rs.599",
      validTill: "11:59 PM, 31 Aug",
      validDate: "Valid till 31 Aug, 2025"
    },
    {
      id: 4,
      title: "Flat 10% Off Upto ₹100",
      description: "On Orders Above ₹499",
      validTill: "11:59 PM, 30 Sep",
      validDate: "Valid till 30 Sep, 2025"
    },
    {
      id: 5,
      title: "Flat Rs.150 off",
      description: "On Orders Above Rs.1299",
      validTill: "11:59 PM, 30 Sep",
      validDate: "Valid till 30 Sep, 2025"
    },
    {
      id: 6,
      title: "Flat Rs.100 off",
      description: "On Orders Above Rs.999",
      validTill: "11:59 PM, 30 Sep",
      validDate: "Valid till 30 Sep, 2025"
    },
    {
      id: 7,
      title: "Flat 10% Off",
      description: "Upto ₹100 on Orders Above ₹499",
      validTill: "11:59 PM, 31 Aug",
      validDate: "Valid till 31 Aug, 2025"
    },
    {
      id: 8,
      title: "10% off on Amul Ice-Creams",
      description: "Buy for ₹249, get 10% extra off On Amul Ice-Creams",
      validTill: "11:59 PM, 31 Jul",
      validDate: "Valid till 31 Jul, 2025"
    }
  ];

  const upcomingCoupons = [
    {
      id: 1,
      title: "10% off on Men's Clothing",
      description: "10% off on Men's Clothing",
      validTill: "11:59 PM, 20 Jan",
      validDate: "Valid till 20 Jan, 2024"
    },
    {
      id: 2,
      title: "5% Off on Men's Clothing",
      description: "5% Off on Men's Clothing",
      validTill: "11:59 PM, 20 Jan",
      validDate: "Valid till 20 Jan, 2024"
    },
    {
      id: 3,
      title: "5% off on Men's Clothing",
      description: "5% off on Men's Clothing",
      validTill: "11:59 PM, 20 Jan",
      validDate: "Valid till 20 Jan, 2024"
    },
    {
      id: 4,
      title: "10% Off on Men's Clothing",
      description: "10% off on Men's Clothing",
      validTill: "11:59 PM, 20 Jan",
      validDate: "Valid till 20 Jan, 2024"
    }
  ];

  interface Coupon {
    id: number;
    title: string;
    description: string;
    validTill: string;
    validDate: string;
  }

  const CouponCard = ({ coupon, isUpcoming = false }: { coupon: Coupon; isUpcoming?: boolean }) => (
    <div className="border border-gray-200 rounded-lg p-4 mb-3 bg-white">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="text-blue-600 font-medium text-sm mb-1">{coupon.title}</h3>
          <p className="text-gray-600 text-xs mb-2">
            {coupon.description} 
            <span className="text-orange-500">
              {coupon.validTill && ` (Valid till: ${coupon.validTill})`}
            </span>
          </p>
        </div>
        <div className="text-right ml-4">
          <p className="text-gray-500 text-xs mb-1">{coupon.validDate}</p>
          <button className="text-blue-600 text-xs hover:underline">
            View T&C
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-4 bg-gray-50 min-h-screen">
      {/* Available Coupons Section */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Available Coupons</h2>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          {availableCoupons.map((coupon) => (
            <CouponCard key={coupon.id} coupon={coupon} />
          ))}
        </div>
      </div>

      {/* Upcoming Coupons Section */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Coupons</h2>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          {upcomingCoupons.map((coupon) => (
            <CouponCard key={coupon.id} coupon={coupon} isUpcoming={true} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CouponPage;