import React, { useState, useEffect } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext';
import { Plus, AlertCircle, Check, X, Settings, ArrowLeft, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

type Profile = {
  id: number;
  email: string;
  username: string;
  full_name: string;
  address: string;
  role: 'user' | 'supplier' | 'admin';
  status: 'pending' | 'approved' | 'rejected';
  is_suspended: boolean;
  created_at: string;
};

type WaterRequest = {
  id: number;
  user_id: number;
  quantity_liters: number;
  requested_date: string;
  status: 'pending' | 'accepted' | 'rejected' | 'delivered';
  supplier_id: number | null;
  notes: string | null;
  created_at: string;
  customer_name?: string;
  customer_address?: string;
};

type SupplierDashboardProps = {
  onBack: () => void;
};

export function SupplierDashboard({ onBack }: SupplierDashboardProps) {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'customers' | 'requests' | 'settings'>('customers');
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [requests, setRequests] = useState<WaterRequest[]>([]);
  const [dailyLimit, setDailyLimit] = useState('50');
  const [loading, setLoading] = useState(true);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [newCustomerPassword, setNewCustomerPassword] = useState('');
  const [newCustomerAddress, setNewCustomerAddress] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const customersData = await api.getCustomers();
      const requestsData = await api.getWaterRequests();
      let settingsData = { daily_limit: 50 };
      try {
        settingsData = await api.getSupplierSettings();
      } catch (error) {
        console.log('Settings not found, using defaults');
      }
      setCustomers(customersData);
      setRequests(requestsData);
      setDailyLimit(settingsData.daily_limit?.toString() || '50');
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await api.createCustomer({
        email: newCustomerEmail,
        password: newCustomerPassword,
        username: newCustomerEmail.split('@')[0],
        full_name: newCustomerName,
        address: newCustomerAddress
      });

      setShowNewCustomer(false);
      setNewCustomerName('');
      setNewCustomerEmail('');
      setNewCustomerPassword('');
      setNewCustomerAddress('');
      await fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteCustomer = async (userId: number) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      await api.deleteUser(userId);
      await fetchData();
    }
  };

  const handleApproveCustomer = async (userId: number) => {
    await api.updateUserStatus(userId, 'approved');
    await fetchData();
  };

  const handleRejectCustomer = async (userId: number) => {
    await api.updateUserStatus(userId, 'rejected');
    await fetchData();
  };

  const handleSuspendCustomer = async (userId: number, isSuspended: boolean) => {
    await api.suspendUser(userId, !isSuspended);
    await fetchData();
  };

  const handleAcceptRequest = async (requestId: number) => {
    await api.updateRequestStatus(requestId, 'accepted');
    await fetchData();
  };

  const handleRejectRequest = async (requestId: number) => {
    await api.updateRequestStatus(requestId, 'rejected');
    await fetchData();
  };

  const handleMarkDelivered = async (requestId: number) => {
    await api.updateRequestStatus(requestId, 'delivered');
    await fetchData();
  };

  if (profile?.is_suspended) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-md mx-auto mt-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="mx-auto mb-4 text-red-600" size={40} />
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Account Suspended</h2>
            <p className="text-gray-600">Your account has been suspended by admin.</p>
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
            <p className="text-gray-600">Your account is awaiting admin approval.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg transition">
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Supplier Dashboard</h1>
              <p className="text-gray-600">{profile?.full_name}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              activeTab === 'customers' ? 'bg-green-600 text-white' : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            My Customers
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              activeTab === 'requests' ? 'bg-green-600 text-white' : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Delivery Requests
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition ${
              activeTab === 'settings' ? 'bg-green-600 text-white' : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Settings size={18} />
            Settings
          </button>
        </div>

        {activeTab === 'customers' && (
          <div>
            <button
              onClick={() => setShowNewCustomer(!showNewCustomer)}
              className="mb-6 flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition"
            >
              <Plus size={20} />
              Add Customer
            </button>

            {showNewCustomer && (
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4">Add New Customer</h2>
                <form onSubmit={handleAddCustomer} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={newCustomerEmail}
                      onChange={(e) => setNewCustomerEmail(e.target.value)}
                      placeholder="customer@example.com"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input
                      type="password"
                      value={newCustomerPassword}
                      onChange={(e) => setNewCustomerPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <textarea
                      value={newCustomerAddress}
                      onChange={(e) => setNewCustomerAddress(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      rows={3}
                      required
                    />
                  </div>
                  {error && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                      <AlertCircle size={18} />
                      {error}
                    </div>
                  )}
                  <div className="flex gap-3">
                    <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition">
                      Add Customer
                    </button>
                    <button type="button" onClick={() => setShowNewCustomer(false)} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 rounded-lg transition">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="space-y-4">
              {loading ? (
                <p className="text-gray-600">Loading customers...</p>
              ) : customers.length === 0 ? (
                <p className="text-gray-600">No customers yet</p>
              ) : (
                customers.map((customer) => (
                  <div key={customer.id} className="bg-white rounded-lg shadow p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Name</p>
                        <p className="font-semibold text-gray-800">{customer.full_name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Email</p>
                        <p className="font-semibold text-gray-800">{customer.email}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <div className="flex gap-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            customer.status === 'approved' ? 'bg-green-100 text-green-800' :
                            customer.status === 'rejected' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {customer.status}
                          </span>
                          {customer.is_suspended && (
                            <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 flex items-center gap-1">
                              <AlertCircle size={14} />
                              Suspended
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4">
                      <p className="text-sm text-gray-600">Address</p>
                      <p className="text-gray-800">{customer.address}</p>
                    </div>
                    <div className="mt-4 flex gap-2 flex-wrap">
                      <EditCustomerForm customer={customer} onSuccess={fetchData} />
                      <button
                        onClick={() => handleDeleteCustomer(customer.id)}
                        className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg transition"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => handleSuspendCustomer(customer.id, customer.is_suspended)}
                        className={`font-medium px-4 py-2 rounded-lg transition ${
                          customer.is_suspended
                            ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                            : 'bg-orange-600 hover:bg-orange-700 text-white'
                        }`}
                      >
                        {customer.is_suspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                      {customer.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveCustomer(customer.id)}
                            className="bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2 rounded-lg transition"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectCustomer(customer.id)}
                            className="bg-gray-600 hover:bg-gray-700 text-white font-medium px-4 py-2 rounded-lg transition"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Delivery Requests</h2>
            {loading ? (
              <p className="text-gray-600">Loading requests...</p>
            ) : requests.length === 0 ? (
              <p className="text-gray-600">No requests yet</p>
            ) : (
              <div className="space-y-4">
                {requests.map((req) => (
                  <div key={req.id} className="bg-white rounded-lg shadow p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Customer</p>
                        <p className="font-semibold text-gray-800">{req.customer_name || 'Unknown'}</p>
                        {req.customer_address && (
                          <p className="text-sm text-gray-600 mt-1">{req.customer_address}</p>
                        )}
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Delivery Date</p>
                        <p className="font-semibold text-gray-800">{new Date(req.requested_date).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Quantity</p>
                        <p className="font-semibold text-gray-800">{req.quantity_liters / 20} bottle{req.quantity_liters / 20 > 1 ? 's' : ''}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                          req.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          req.status === 'accepted' ? 'bg-green-100 text-green-800' :
                          req.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                    </div>

                    {req.status === 'pending' && (
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleAcceptRequest(req.id)}
                          className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition"
                        >
                          <Check size={18} />
                          Accept
                        </button>
                        <button
                          onClick={() => handleRejectRequest(req.id)}
                          className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2 rounded-lg transition"
                        >
                          <X size={18} />
                          Reject
                        </button>
                      </div>
                    )}

                    {req.status === 'accepted' && (
                      <button
                        onClick={() => handleMarkDelivered(req.id)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition"
                      >
                        Mark as Delivered
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Default Settings</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Default Daily Bottle Limit (20L bottles)</label>
                <input
                  type="number"
                  value={dailyLimit}
                  onChange={(e) => setDailyLimit(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  min="1"
                />
                <p className="text-sm text-gray-600 mt-1">Default maximum number of bottles per day (can be overridden per date)</p>
              </div>
              <button
                onClick={async () => {
                  setSavingSettings(true);
                  try {
                    // Save default settings
                    await api.saveSupplierSettings({ daily_limit: parseInt(dailyLimit) });
                    
                    // FORCE reset entire current week to new default
                    const today = new Date();
                    const startOfWeek = new Date(today);
                    startOfWeek.setDate(today.getDate() - today.getDay());
                    
                    console.log('Forcing current week reset to', dailyLimit, 'bottles');
                    
                    // Save each day of current week with new default
                    for (let i = 0; i < 7; i++) {
                      const date = new Date(startOfWeek);
                      date.setDate(startOfWeek.getDate() + i);
                      const yyyy = date.getFullYear();
                      const mm = String(date.getMonth() + 1).padStart(2, '0');
                      const dd = String(date.getDate()).padStart(2, '0');
                      const dateStr = `${yyyy}-${mm}-${dd}`;
                      
                      // Force save each day as available with new limit
                      await api.saveDailyAvailability(dateStr, true, parseInt(dailyLimit));
                      console.log('Force updated', dateStr, 'to available with', dailyLimit, 'bottles');
                    }
                    
                    alert('Default settings applied to entire current week!');
                    // Force page refresh to update calendar
                    window.location.reload();
                  } catch (error) {
                    console.error('Save error:', error);
                    alert('Failed to save settings');
                  }
                  setSavingSettings(false);
                }}
                disabled={savingSettings}
                className="mt-4 bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2 rounded-lg transition disabled:opacity-50"
              >
                {savingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
            
            <DailyAvailabilityCalendar />
          </div>
        )}
      </div>
    </div>
  );
}

function EditCustomerForm({ customer, onSuccess }: { customer: Profile, onSuccess: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ username: customer.username, full_name: customer.full_name, address: customer.address });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.updateUser(customer.id, formData);
      setShowForm(false);
      onSuccess();
    } catch (error: any) {
      alert(error.message);
    }
    setLoading(false);
  };

  if (!showForm) {
    return (
      <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
        Edit
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Edit Customer</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="text" placeholder="Full Name" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="text" placeholder="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full p-2 border rounded" required />
          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DailyAvailabilityCalendar() {
  const { user, profile } = useAuth();
  // Always start with current month
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date(); // Use actual current date
    console.log('Calendar starting with date:', now.toDateString());
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [availability, setAvailability] = useState<Record<string, {is_available: boolean, bottle_limit: number}>>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [bottleLimit, setBottleLimit] = useState(50);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchAvailability();
    }
  }, [currentDate, user]);

  const fetchAvailability = async () => {
    try {
      console.log('User object in fetch:', user);
      const userId = user.id || user.user?.id || profile?.id;
      console.log('Using user ID:', userId);
      if (!userId) {
        console.error('No user ID available');
        return;
      }
      const data = await api.getDailyAvailability(userId);
      const availabilityMap: Record<string, {is_available: boolean, bottle_limit: number}> = {};
      
      // Get default daily limit from supplier settings
      let defaultLimit = 50;
      try {
        const settings = await api.getSupplierSettings();
        defaultLimit = settings.daily_limit || 50;
        console.log('Default limit from settings:', defaultLimit);
      } catch (error) {
        console.log('Using default limit of 50');
      }
      
      // Add saved settings
      console.log('Raw data from API:', data);
      console.log('Data length:', data.length);
      data.forEach((item: any) => {
        console.log('Processing item:', item);
        // Convert database date to YYYY-MM-DD format to match calendar
        const dbDate = new Date(item.date);
        const yyyy = dbDate.getFullYear();
        const mm = String(dbDate.getMonth() + 1).padStart(2, '0');
        const dd = String(dbDate.getDate()).padStart(2, '0');
        const formattedDate = `${yyyy}-${mm}-${dd}`;
        
        availabilityMap[formattedDate] = { is_available: item.is_available, bottle_limit: item.bottle_limit };
        console.log('Added saved setting:', item.date, '→', formattedDate, '→', { is_available: item.is_available, bottle_limit: item.bottle_limit });
      });
      
      // Set ONLY current week with default settings if not configured
      const today = new Date();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday
      
      console.log('Setting current week availability...');
      console.log('Current week start:', startOfWeek.toDateString());
      
      for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;
        
        console.log('Checking current week date:', dateStr, 'Existing setting:', availabilityMap[dateStr]);
        
        // Only set default if not already configured (don't override saved settings)
        if (!availabilityMap[dateStr]) {
          availabilityMap[dateStr] = { is_available: true, bottle_limit: defaultLimit };
          console.log('Set', dateStr, 'to default available with', defaultLimit, 'bottles');
        } else {
          console.log('Keeping saved setting for', dateStr, ':', availabilityMap[dateStr]);
        }
      }
      
      console.log('Final availability map:', availabilityMap);
      setAvailability(availabilityMap);
    } catch (error) {
      console.error('Error fetching availability:', error);
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const formatDate = (day: number) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const date = new Date(year, month, day);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const handleDateClick = (day: number) => {
    const dateStr = formatDate(day);
    setSelectedDate(dateStr);
    const dayAvailability = availability[dateStr];
    if (dayAvailability) {
      // Show previously saved settings
      setIsAvailable(dayAvailability.is_available);
      setBottleLimit(dayAvailability.bottle_limit);
    } else {
      // Show default settings for new dates
      setIsAvailable(true);
      setBottleLimit(50);
    }
  };

  const handleSave = async () => {
    if (!selectedDate) return;
    setLoading(true);
    try {
      console.log('Saving availability:', { date: selectedDate, available: isAvailable, limit: bottleLimit });
      await api.saveDailyAvailability(selectedDate, isAvailable, bottleLimit);
      console.log('Save successful, updating local state');
      
      // Update local state immediately
      setAvailability(prev => ({
        ...prev,
        [selectedDate]: { is_available: isAvailable, bottle_limit: bottleLimit }
      }));
      setSelectedDate(null);
      alert('Availability saved successfully!');
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save availability: ' + error.message);
    }
    setLoading(false);
  };

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const days = getDaysInMonth(currentDate);

  console.log('User object:', user);
  console.log('Profile object:', profile);
  
  if (!user) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-8">
          <p className="text-gray-600">Loading calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Calendar size={20} />
          Daily Service Availability
        </h2>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))} className="p-1 hover:bg-gray-100 rounded">
            <ChevronLeft size={20} />
          </button>
          <span className="font-medium">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</span>
          <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))} className="p-1 hover:bg-gray-100 rounded">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="p-2 text-center text-sm font-medium text-gray-600">{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 mb-4">
        {days.map((day, index) => {
          if (!day) return <div key={`empty-${index}`} className="p-2"></div>;
          const dateStr = formatDate(day);
          const dayAvailability = availability[dateStr];
          const isUnavailable = dayAvailability && !dayAvailability.is_available;
          const isPast = new Date(dateStr) < new Date(new Date().toISOString().split('T')[0]);
          
          return (
            <button
              key={`day-${dateStr}`}
              onClick={() => !isPast && handleDateClick(day)}
              disabled={isPast}
              className={`p-1 text-xs rounded transition flex flex-col items-center justify-center h-12 ${
                isPast ? 'text-gray-400 cursor-not-allowed' :
                selectedDate === dateStr ? 'bg-blue-500 text-white' :
                isUnavailable ? 'bg-red-500 text-white hover:bg-red-600' :
                dayAvailability && dayAvailability.is_available ? 'bg-green-500 text-white hover:bg-green-600' :
                'bg-gray-300 text-gray-600 hover:bg-gray-400'
              }`}
            >
              <span>{day}</span>
              {dayAvailability && dayAvailability.is_available && (
                <span className="text-xs">{dayAvailability.bottle_limit}b</span>
              )}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div className="border-t pt-4">
          <h3 className="font-medium mb-3">Settings for {selectedDate}</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2">
                <input type="radio" checked={isAvailable} onChange={() => setIsAvailable(true)} />
                <span className="text-green-700">Service Available</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" checked={!isAvailable} onChange={() => setIsAvailable(false)} />
                <span className="text-red-700">Service Unavailable</span>
              </label>
            </div>
            {isAvailable && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bottle Limit</label>
                <input
                  type="number"
                  value={bottleLimit}
                  onChange={(e) => setBottleLimit(parseInt(e.target.value))}
                  className="w-32 px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  min="1"
                />
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={handleSave} disabled={loading} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition disabled:opacity-50">
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button onClick={() => setSelectedDate(null)} className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 text-sm text-gray-600">
        <p><span className="inline-block w-3 h-3 bg-green-100 rounded mr-2"></span>Service Available</p>
        <p><span className="inline-block w-3 h-3 bg-red-100 rounded mr-2"></span>Service Unavailable</p>
        <p><span className="inline-block w-3 h-3 bg-gray-100 rounded mr-2"></span>Default Settings</p>
      </div>
    </div>
  );
}