import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, ArrowLeft } from 'lucide-react';

type LoginProps = {
  onSwitch: () => void;
  onLoginSuccess?: () => void;
  isAdmin?: boolean;
};

export function Login({ onSwitch, onLoginSuccess, isAdmin = false }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(email, password);
      onLoginSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const bgColor = isAdmin ? 'from-purple-50 to-indigo-100' : 'from-blue-50 to-indigo-100';
  const buttonColor = isAdmin ? 'bg-purple-600 hover:bg-purple-700' : 'bg-blue-600 hover:bg-blue-700';
  const ringColor = isAdmin ? 'focus:ring-purple-500' : 'focus:ring-blue-500';

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgColor} flex items-center justify-center p-4`}>
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <button
          onClick={onSwitch}
          className="mb-4 p-2 hover:bg-gray-100 rounded-lg transition"
        >
          <ArrowLeft size={24} />
        </button>

        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">AquaFlow</h1>
        <p className="text-center text-gray-600 mb-8">
          {isAdmin ? 'Admin Login' : 'Customer Login'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 ${ringColor} focus:border-transparent`}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 ${ringColor} focus:border-transparent`}
              required
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
              <AlertCircle size={18} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full ${buttonColor} text-white font-medium py-2 rounded-lg transition disabled:opacity-50`}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {!isAdmin && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-center text-gray-600 text-sm">
              Don't have an account?{' '}
              <button onClick={onSwitch} className="text-blue-600 hover:text-blue-700 font-medium">
                Register here
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}