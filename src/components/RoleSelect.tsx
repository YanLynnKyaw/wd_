import React from 'react';
import { Users, Droplet, Lock } from 'lucide-react';

type RoleSelectProps = {
  onSelectRole: (role: 'user' | 'supplier' | 'admin') => void;
};

export function RoleSelect({ onSelectRole }: RoleSelectProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-2xl">💧</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-800">AquaFlow</h1>
          </div>
          <p className="text-gray-600 text-lg">Water Bottle Delivery Service</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            onClick={() => onSelectRole('user')}
            className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-8 text-center"
          >
            <Users className="mx-auto mb-4 text-blue-600" size={48} />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Customer</h2>
            <p className="text-gray-600 mb-4">Order water bottles for home delivery</p>
            <span className="inline-block bg-blue-100 text-blue-800 px-4 py-1 rounded-full text-sm">Login / Register</span>
          </button>

          <button
            onClick={() => onSelectRole('supplier')}
            className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-8 text-center"
          >
            <Droplet className="mx-auto mb-4 text-green-600" size={48} />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Supplier</h2>
            <p className="text-gray-600 mb-4">Manage deliveries and customers</p>
            <span className="inline-block bg-green-100 text-green-800 px-4 py-1 rounded-full text-sm">Login / Register</span>
          </button>

          <button
            onClick={() => onSelectRole('admin')}
            className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-8 text-center"
          >
            <Lock className="mx-auto mb-4 text-purple-600" size={48} />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Admin</h2>
            <p className="text-gray-600 mb-4">System management and reporting</p>
            <span className="inline-block bg-purple-100 text-purple-800 px-4 py-1 rounded-full text-sm">Login Only</span>
          </button>
        </div>

        <p className="text-center text-gray-600 text-sm mt-8">
          Each role has separate access and management capabilities
        </p>
      </div>
    </div>
  );
}