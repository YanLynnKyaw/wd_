import React, { useState, useEffect } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext';
import { Plus, AlertCircle, CheckCircle, Clock, ArrowLeft } from 'lucide-react';

type WaterRequest = {
  id: number;
  user_id: number;
  quantity_liters: number;
  requested_date: string;
  status: 'pending' | 'accepted' | 'rejected' | 'delivered';
  supplier_id: number | null;
  notes: string | null;
  created_at: string;
};

type CustomerPortalProps = {
  onBack: () => void;
};

export function CustomerPortal({ onBack }: CustomerPortalProps) {
  const { user, profile } = useAuth();
  const [requests, setRequests] = useState<WaterRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [requestedDate, setRequestedDate] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [unavailableDates, setUnavailableDates] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      fetchRequests();
      checkServiceAvailability();
    }
  }, [user]);

  const checkServiceAvailability = async () => {
    try {
      // Get only current week and check availability
      const dates = [];
      const today = new Date();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday
      
      // Check only current week (7 days)
      for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;
        
        const availability = await api.checkAvailability(dateStr);
        if (!availability.available) {
          dates.push(dateStr);
        }
      }
      setUnavailableDates(dates);
    } catch (error) {
      console.error('Error checking availability:', error);
    }
  };

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await api.getWaterRequests();
      setRequests(data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
    setLoading(false);
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    // Check if selected date is unavailable
    if (unavailableDates.includes(requestedDate)) {
      setError('Service is not available on the selected date. Please choose another date.');
      setSubmitting(false);
      return;
    }

    try {
      await api.createWaterRequest({
        quantity_liters: quantity * 20,
        requested_date: requestedDate
      });
      await fetchRequests();
      setShowForm(false);
      setRequestedDate('');
      setQuantity(1);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (profile?.is_suspended) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-md mx-auto mt-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="mx-auto mb-4 text-red-600" size={40} />
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Account Suspended</h2>
            <p className="text-gray-600">Your account has been suspended. Please contact support.</p>
          </div>
        </div>
      </div>
    );
  }

  if (profile?.status === 'pending') {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-md mx-auto mt-12">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
            <AlertCircle className="mx-auto mb-4 text-yellow-600" size={40} />
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Account Pending</h2>
            <p className="text-gray-600">Your account is awaiting supplier approval. You'll be able to request water bottles once approved.</p>
          </div>
        </div>
      </div>
    );
  }

  if (profile?.status === 'rejected') {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-md mx-auto mt-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="mx-auto mb-4 text-red-600" size={40} />
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Account Rejected</h2>
            <p className="text-gray-600">Your account registration was rejected. Please contact your supplier for more information.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-200 rounded-lg transition"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Welcome, {profile?.full_name}</h1>
            <p className="text-gray-600">Manage your water bottle delivery requests</p>
          </div>
        </div> */}

        {/* Customer Information Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Your Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="font-semibold text-gray-800">{profile?.full_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-semibold text-gray-800">{profile?.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Address</p>
              <p className="font-semibold text-gray-800">{profile?.address}</p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="mb-6 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition"
        >
          <Plus size={20} />
          New Request
        </button>

        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Request Water Bottle</h2>
            <form onSubmit={handleCreateRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date</label>
                <input
                  type="date"
                  value={requestedDate}
                  onChange={(e) => setRequestedDate(e.target.value)}
                  min={(() => {
                    const now = new Date();
                    const currentHour = now.getHours();
                    // If after 5 PM (17:00), start from tomorrow
                    if (currentHour >= 17) {
                      const tomorrow = new Date(now);
                      tomorrow.setDate(now.getDate() + 1);
                      const year = tomorrow.getFullYear();
                      const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
                      const day = String(tomorrow.getDate()).padStart(2, '0');
                      return `${year}-${month}-${day}`;
                    }
                    // Before 5 PM, can order for today
                    const year = now.getFullYear();
                    const month = String(now.getMonth() + 1).padStart(2, '0');
                    const day = String(now.getDate()).padStart(2, '0');
                    return `${year}-${month}-${day}`;
                  })()}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    unavailableDates.includes(requestedDate) ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  required
                />
                {unavailableDates.includes(requestedDate) && (
                  <p className="text-sm text-red-600 mt-1">⚠️ Service is not available on this date</p>
                )}
                {(() => {
                  const now = new Date();
                  const currentHour = now.getHours();
                  if (currentHour >= 17) {
                    return (
                      <p className="text-sm text-orange-600 mt-1">
                        ⏰ Orders for today close at 5:00 PM. You can order for tomorrow onwards.
                      </p>
                    );
                  }
                  return (
                    <p className="text-sm text-green-600 mt-1">
                      ✅ You can still order for today until 5:00 PM
                    </p>
                  );
                })()}
                {unavailableDates.length > 0 && (
                  <p className="text-sm text-gray-600 mt-1">
                    Unavailable dates this week: {unavailableDates.map(date => new Date(date).toLocaleDateString()).join(', ')}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {[1,2].map(num => (
                    <option key={num} value={num}>{num} bottle{num > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                  <AlertCircle size={18} />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">Your Requests</h2>
          {loading ? (
            <p className="text-gray-600">Loading requests...</p>
          ) : requests.length === 0 ? (
            <p className="text-gray-600">No requests yet. Create your first one!</p>
          ) : (
            requests.map((req) => (
              <div key={req.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Delivery Date</p>
                    <p className="text-lg font-semibold text-gray-800">{new Date(req.requested_date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {req.status === 'pending' && <Clock className="text-yellow-600" size={20} />}
                    {req.status === 'accepted' && <CheckCircle className="text-green-600" size={20} />}
                    {req.status === 'rejected' && <AlertCircle className="text-red-600" size={20} />}
                    {req.status === 'delivered' && <CheckCircle className="text-blue-600" size={20} />}
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      req.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      req.status === 'accepted' ? 'bg-green-100 text-green-800' :
                      req.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Quantity: <span className="font-semibold text-gray-800">{req.quantity_liters / 20} bottle{req.quantity_liters / 20 > 1 ? 's' : ''}</span></span>
                  <span className="text-gray-500">Requested on {new Date(req.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}