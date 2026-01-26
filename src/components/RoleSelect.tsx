import React from 'react';
import { Users, Droplet, Lock } from 'lucide-react';

type RoleSelectProps = {
  onSelectRole: (role: 'user' | 'supplier' | 'admin') => void;
};

export function RoleSelect({ onSelectRole }: RoleSelectProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg">
              <span className="text-xl sm:text-2xl">💧</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-800">AquaFlow</h1>
          </div>
          <p className="text-gray-600 text-base sm:text-lg">Water Bottle Delivery Service</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <button
            onClick={() => onSelectRole('user')}
            className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 sm:p-8 text-center hover:scale-105 active:scale-95"
          >
            <Users className="mx-auto mb-3 sm:mb-4 text-blue-600" size={40} />
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Customer</h2>
            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">Order water bottles for home delivery</p>
            <span className="inline-block bg-blue-100 text-blue-800 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium">Login / Register</span>
          </button>

          <button
            onClick={() => onSelectRole('supplier')}
            className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 sm:p-8 text-center hover:scale-105 active:scale-95"
          >
            <Droplet className="mx-auto mb-3 sm:mb-4 text-green-600" size={40} />
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Supplier</h2>
            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">Manage deliveries and customers</p>
            <span className="inline-block bg-green-100 text-green-800 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium">Login / Register</span>
          </button>

          <button
            onClick={() => onSelectRole('admin')}
            className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 sm:p-8 text-center hover:scale-105 active:scale-95 sm:col-span-2 lg:col-span-1"
          >
            <Lock className="mx-auto mb-3 sm:mb-4 text-purple-600" size={40} />
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Admin</h2>
            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">System management and reporting</p>
            <span className="inline-block bg-purple-100 text-purple-800 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium">Login Only</span>
          </button>
        </div>

        <p className="text-center text-gray-600 text-xs sm:text-sm mt-6 sm:mt-8 px-4">
          Each role has separate access and management capabilities
        </p>
      </div>
    </div>
  );
}