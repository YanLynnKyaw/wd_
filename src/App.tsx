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
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-base sm:text-lg">💧</span>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-800">AquaFlow</h1>
              {profile.role === 'user' && <span className="hidden sm:inline text-xs text-gray-600">Customer Portal</span>}
              {profile.role === 'supplier' && <span className="hidden sm:inline text-xs text-gray-600">Supplier Portal</span>}
              {profile.role === 'admin' && <span className="hidden sm:inline text-xs text-gray-600">Admin Portal</span>}
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="text-right">
              <p className="text-xs text-gray-600 hidden sm:block">
                {profile.role === 'user' && 'Customer'}
                {profile.role === 'supplier' && 'Supplier'}
                {profile.role === 'admin' && 'Admin'}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-gray-800 truncate max-w-[120px] sm:max-w-none">{profile.full_name}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 sm:gap-2 text-gray-600 hover:text-gray-800 transition p-2 hover:bg-gray-100 rounded-lg active:scale-95"
              title="Logout"
            >
              <LogOut size={18} />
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