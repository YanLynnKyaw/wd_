import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RoleSelect } from './components/RoleSelect';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { SupplierAuthPortal } from './components/SupplierAuthPortal';
import { CustomerPortal } from './components/CustomerPortal';
import { SupplierDashboard } from './components/SupplierDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { LogOut } from 'lucide-react';

type AuthState = 'role-select' | 'customer-auth' | 'supplier-auth' | 'admin-login' | 'logged-in';

function AuthFlow() {
  const [authState, setAuthState] = useState<AuthState>('role-select');
  const [isSupplierLogin, setIsSupplierLogin] = useState(true);

  const handleSelectRole = (role: 'user' | 'supplier' | 'admin') => {
    if (role === 'user') {
      setAuthState('customer-auth');
    } else if (role === 'supplier') {
      setAuthState('supplier-auth');
      setIsSupplierLogin(true);
    } else if (role === 'admin') {
      setAuthState('admin-login');
    }
  };

  if (authState === 'role-select') {
    return <RoleSelect onSelectRole={handleSelectRole} />;
  }

  if (authState === 'customer-auth') {
    return (
      <Login
        onSwitch={() => setAuthState('role-select')}
        onLoginSuccess={() => setAuthState('logged-in')}
      />
    );
  }

  if (authState === 'supplier-auth') {
    return (
      <SupplierAuthPortal
        isLogin={isSupplierLogin}
        onSwitch={() => setIsSupplierLogin(!isSupplierLogin)}
        onBack={() => setAuthState('role-select')}
      />
    );
  }

  if (authState === 'admin-login') {
    return (
      <Login
        isAdmin
        onSwitch={() => setAuthState('role-select')}
        onLoginSuccess={() => setAuthState('logged-in')}
      />
    );
  }

  return null;
}

function MainApp() {
  const { user, profile, loading, signOut } = useAuth();
  const [showPortal, setShowPortal] = useState(true);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <p className="text-lg text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!user || !profile) {
    return <AuthFlow />;
  }

  const handleLogout = async () => {
    await signOut();
    setShowPortal(true);
  };

  const handleBackToRoleSelect = async () => {
    await signOut();
    setShowPortal(true);
  };

  return (
    <div className="min-h-screen">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">💧</span>
            </div>
            <h1 className="text-xl font-bold text-gray-800">AquaFlow</h1>
            {profile.role === 'user' && <span className="ml-4 text-sm text-gray-600">Customer Portal</span>}
            {profile.role === 'supplier' && <span className="ml-4 text-sm text-gray-600">Supplier Portal</span>}
            {profile.role === 'admin' && <span className="ml-4 text-sm text-gray-600">Admin Portal</span>}
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-gray-600">
                {profile.role === 'user' && 'Customer'}
                {profile.role === 'supplier' && 'Supplier'}
                {profile.role === 'admin' && 'Admin'}
              </p>
              <p className="text-sm font-semibold text-gray-800">{profile.full_name}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      {profile.role === 'user' && <CustomerPortal onBack={handleBackToRoleSelect} />}
      {profile.role === 'supplier' && <SupplierDashboard onBack={handleBackToRoleSelect} />}
      {profile.role === 'admin' && <AdminDashboard onBack={handleBackToRoleSelect} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}