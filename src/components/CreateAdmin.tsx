import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function CreateAdmin() {
  const [isCreating, setIsCreating] = useState(false);
  const [message, setMessage] = useState('');
  const { createAdminAccount } = useAuth();

  const handleCreateAdmin = async () => {
    setIsCreating(true);
    setMessage('');
    
    try {
      await createAdminAccount('admin@aquaflow.com', 'admin123456');
      setMessage('✅ Admin account created successfully!\nEmail: mgmg@gmail.com\nPassword: 2122\n⚠️ Please change password after first login');
    } catch (error: any) {
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Create Admin Account</h2>
      <button
        onClick={handleCreateAdmin}
        disabled={isCreating}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {isCreating ? 'Creating...' : 'Create Admin Account'}
      </button>
      {message && (
        <div className="mt-4 p-3 bg-gray-100 rounded whitespace-pre-line text-sm">
          {message}
        </div>
      )}
    </div>
  );
}