import React, { useState, useEffect } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext';
import { Plus, AlertCircle, Check, X, Settings, ArrowLeft, Calendar, ChevronLeft, ChevronRight, Users, Package, Droplets } from 'lucide-react';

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

type SupplierDashboardProps = { onBack: () => void };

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

  useEffect(() => { if (user) fetchData(); }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [customersData, requestsData] = await Promise.all([api.getCustomers(), api.getWaterRequests()]);
      let settingsData = { daily_limit: 50 };
      try { settingsData = await api.getSupplierSettings(); } catch {}
      setCustomers(customersData);
      setRequests(requestsData);
      setDailyLimit(settingsData.daily_limit?.toString() || '50');
    } catch (error) { console.error('Error:', error); }
    setLoading(false);
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.createCustomer({ email: newCustomerEmail, password: newCustomerPassword, username: newCustomerEmail.split('@')[0], full_name: newCustomerName, address: newCustomerAddress });
      setShowNewCustomer(false);
      setNewCustomerName(''); setNewCustomerEmail(''); setNewCustomerPassword(''); setNewCustomerAddress('');
      await fetchData();
    } catch (err: any) { setError(err.message); }
  };

  const handleDeleteCustomer = async (userId: number) => { if (confirm('Delete this customer?')) { await api.deleteUser(userId); await fetchData(); } };
  const handleApproveCustomer = async (userId: number) => { await api.updateUserStatus(userId, 'approved'); await fetchData(); };
  const handleRejectCustomer = async (userId: number) => { await api.updateUserStatus(userId, 'rejected'); await fetchData(); };
  const handleSuspendCustomer = async (userId: number, isSuspended: boolean) => { await api.suspendUser(userId, !isSuspended); await fetchData(); };
  const handleAcceptRequest = async (requestId: number) => { await api.updateRequestStatus(requestId, 'accepted'); await fetchData(); };
  const handleRejectRequest = async (requestId: number) => { await api.updateRequestStatus(requestId, 'rejected'); await fetchData(); };
  const handleMarkDelivered = async (requestId: number) => { await api.updateRequestStatus(requestId, 'delivered'); await fetchData(); };

  const pendingRequests = requests.filter(r => r.status === 'pending').length;
  const deliveredToday = requests.filter(r => r.status === 'delivered').length;
  const totalBottles = requests.filter(r => r.status === 'delivered').reduce((sum, r) => sum + r.quantity_liters / 20, 0);

  if (profile?.is_suspended) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center max-w-md shadow-sm">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-500" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Account Suspended</h2>
          <p className="text-gray-500">Your account has been suspended by admin.</p>
        </div>
      </div>
    );
  }

  if (profile?.status === 'pending') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center max-w-md shadow-sm">
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-amber-500" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Account Pending</h2>
          <p className="text-gray-500">Your account is awaiting admin approval.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      {/* <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-xl transition-all">
                <ArrowLeft className="text-gray-700" size={22} />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-500 text-sm hidden sm:block">{profile?.full_name}</p>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-semibold">
              {profile?.full_name?.charAt(0) || 'S'}
            </div>
          </div>
        </div>
      </header> */}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: 'Customers', value: customers.length, icon: Users, color: 'sky' },
            { label: 'Pending', value: pendingRequests, icon: Package, color: 'amber' },
            { label: 'Delivered', value: deliveredToday, icon: Check, color: 'emerald' },
            { label: 'Bottles', value: totalBottles, icon: Droplets, color: 'sky' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5">
              <div className={`w-10 h-10 rounded-xl bg-${stat.color}-50 flex items-center justify-center mb-3`}>
                <stat.icon className={`text-${stat.color}-500`} size={20} />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-gray-500 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            { id: 'customers', label: 'Customers', icon: Users },
            { id: 'requests', label: 'Requests', icon: Package },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id ? 'bg-sky-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}>
              <tab.icon size={18} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Customers Tab */}
        {activeTab === 'customers' && (
          <div className="space-y-4">
            <button onClick={() => setShowNewCustomer(!showNewCustomer)}
              className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl font-medium transition-all">
              <Plus size={20} />Add Customer
            </button>

            {showNewCustomer && (
              <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">New Customer</h2>
                <form onSubmit={handleAddCustomer} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                      <input type="text" value={newCustomerName} onChange={(e) => setNewCustomerName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                      <input type="email" value={newCustomerEmail} onChange={(e) => setNewCustomerEmail(e.target.value)}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                      <input type="password" value={newCustomerPassword} onChange={(e) => setNewCustomerPassword(e.target.value)}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
                      <input type="text" value={newCustomerAddress} onChange={(e) => setNewCustomerAddress(e.target.value)}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all" required />
                    </div>
                  </div>
                  {error && <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm"><AlertCircle size={18} />{error}</div>}
                  <div className="flex gap-3">
                    <button type="submit" className="flex-1 bg-sky-500 hover:bg-sky-600 text-white font-medium py-2.5 rounded-xl transition-all">Add</button>
                    <button type="button" onClick={() => setShowNewCustomer(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 rounded-xl transition-all">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid gap-4">
              {loading ? <div className="text-center py-12 text-gray-500">Loading...</div> : customers.length === 0 ? <div className="text-center py-12 text-gray-500">No customers yet</div> : (
                customers.map((customer) => (
                  <div key={customer.id} className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 hover:shadow-md transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-semibold shrink-0">
                          {customer.full_name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-900 truncate">{customer.full_name}</h3>
                          <p className="text-gray-500 text-sm truncate">{customer.email}</p>
                          <p className="text-gray-400 text-xs truncate mt-0.5">{customer.address}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          customer.status === 'approved' ? 'bg-emerald-50 text-emerald-600' :
                          customer.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                        }`}>{customer.status}</span>
                        {customer.is_suspended && <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600">Suspended</span>}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4 flex-wrap">
                      <EditCustomerForm customer={customer} onSuccess={fetchData} />
                      <button onClick={() => handleDeleteCustomer(customer.id)} className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm hover:bg-red-100 transition-all">Delete</button>
                      <button onClick={() => handleSuspendCustomer(customer.id, customer.is_suspended)} className={`px-3 py-1.5 rounded-lg text-sm transition-all ${customer.is_suspended ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'}`}>
                        {customer.is_suspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                      {customer.status === 'pending' && (
                        <>
                          <button onClick={() => handleApproveCustomer(customer.id)} className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-sm hover:bg-emerald-100 transition-all">Approve</button>
                          <button onClick={() => handleRejectCustomer(customer.id)} className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200 transition-all">Reject</button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            {loading ? <div className="text-center py-12 text-gray-500">Loading...</div> : requests.length === 0 ? <div className="text-center py-12 text-gray-500">No requests yet</div> : (
              requests.map((req) => (
                <div key={req.id} className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 hover:shadow-md transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center shrink-0">
                        <Droplets className="text-sky-500" size={22} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{req.customer_name || 'Unknown'}</h3>
                        <p className="text-gray-500 text-sm">{req.customer_address}</p>
                        <div className="flex flex-wrap gap-3 mt-2 text-sm">
                          <span className="text-gray-600">{new Date(req.requested_date).toLocaleDateString()}</span>
                          <span className="text-sky-600 font-medium">{req.quantity_liters / 20} bottle{req.quantity_liters / 20 > 1 ? 's' : ''}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium self-start ${
                      req.status === 'pending' ? 'bg-amber-50 text-amber-600' :
                      req.status === 'accepted' ? 'bg-emerald-50 text-emerald-600' :
                      req.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-sky-50 text-sky-600'
                    }`}>{req.status}</span>
                  </div>
                  {req.status === 'pending' && (
                    <div className="flex gap-3 mt-4">
                      <button onClick={() => handleAcceptRequest(req.id)} className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-2.5 rounded-xl transition-all">
                        <Check size={18} />Accept
                      </button>
                      <button onClick={() => handleRejectRequest(req.id)} className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 rounded-xl transition-all">
                        <X size={18} />Reject
                      </button>
                    </div>
                  )}
                  {req.status === 'accepted' && (
                    <button onClick={() => handleMarkDelivered(req.id)} className="w-full mt-4 bg-sky-500 hover:bg-sky-600 text-white font-medium py-2.5 rounded-xl transition-all">
                      Mark Delivered
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Default Settings</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Daily Bottle Limit</label>
                <input type="number" value={dailyLimit} onChange={(e) => setDailyLimit(e.target.value)} min="1"
                  className="w-full sm:w-48 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all" />
                <p className="text-gray-400 text-sm mt-1.5">Max bottles per day</p>
              </div>
              <button onClick={async () => {
                  setSavingSettings(true);
                  try {
                    await api.saveSupplierSettings({ daily_limit: parseInt(dailyLimit) });
                    const today = new Date();
                    const startOfWeek = new Date(today);
                    startOfWeek.setDate(today.getDate() - today.getDay());
                    for (let i = 0; i < 7; i++) {
                      const date = new Date(startOfWeek);
                      date.setDate(startOfWeek.getDate() + i);
                      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                      await api.saveDailyAvailability(dateStr, true, parseInt(dailyLimit));
                    }
                    alert('Settings saved!');
                    window.location.reload();
                  } catch { alert('Failed to save'); }
                  setSavingSettings(false);
                }} disabled={savingSettings}
                className="mt-4 bg-sky-500 hover:bg-sky-600 text-white font-medium px-6 py-2.5 rounded-xl transition-all disabled:opacity-50">
                {savingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
            <DailyAvailabilityCalendar />
          </div>
        )}
      </main>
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
    try { await api.updateUser(customer.id, formData); setShowForm(false); onSuccess(); } catch (error: any) { alert(error.message); }
    setLoading(false);
  };

  if (!showForm) return <button onClick={() => setShowForm(true)} className="px-3 py-1.5 bg-sky-50 text-sky-600 rounded-lg text-sm hover:bg-sky-100 transition-all">Edit</button>;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Customer</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Full Name" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <div className="flex gap-3">
            <button type="submit" disabled={loading} className="flex-1 bg-sky-500 hover:bg-sky-600 text-white py-2.5 rounded-xl disabled:opacity-50 transition-all">{loading ? 'Saving...' : 'Save'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl transition-all">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DailyAvailabilityCalendar() {
  const { user, profile } = useAuth();
  const [currentDate, setCurrentDate] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [availability, setAvailability] = useState<Record<string, {is_available: boolean, bottle_limit: number}>>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [bottleLimit, setBottleLimit] = useState(50);
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (user) fetchAvailability(); }, [currentDate, user]);

  const fetchAvailability = async () => {
    try {
      const userId = user.id || user.user?.id || profile?.id;
      if (!userId) return;
      const data = await api.getDailyAvailability(userId);
      const availabilityMap: Record<string, {is_available: boolean, bottle_limit: number}> = {};
      let defaultLimit = 50;
      try { const settings = await api.getSupplierSettings(); defaultLimit = settings.daily_limit || 50; } catch {}
      
      data.forEach((item: any) => {
        const dbDate = new Date(item.date);
        const dateStr = `${dbDate.getFullYear()}-${String(dbDate.getMonth() + 1).padStart(2, '0')}-${String(dbDate.getDate()).padStart(2, '0')}`;
        availabilityMap[dateStr] = { is_available: item.is_available, bottle_limit: item.bottle_limit };
      });
      
      const today = new Date();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        if (!availabilityMap[dateStr]) availabilityMap[dateStr] = { is_available: true, bottle_limit: defaultLimit };
      }
      setAvailability(availabilityMap);
    } catch (error) { console.error('Error:', error); }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear(), month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDay.getDay(); i++) days.push(null);
    for (let i = 1; i <= lastDay.getDate(); i++) days.push(i);
    return days;
  };

  const formatDate = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  const handleDateClick = (day: number) => {
    const dateStr = formatDate(day);
    setSelectedDate(dateStr);
    const dayAvailability = availability[dateStr];
    setIsAvailable(dayAvailability?.is_available ?? true);
    setBottleLimit(dayAvailability?.bottle_limit ?? 50);
  };

  const handleSave = async () => {
    if (!selectedDate) return;
    setLoading(true);
    try {
      await api.saveDailyAvailability(selectedDate, isAvailable, bottleLimit);
      setAvailability(prev => ({ ...prev, [selectedDate]: { is_available: isAvailable, bottle_limit: bottleLimit } }));
      setSelectedDate(null);
    } catch { alert('Failed to save'); }
    setLoading(false);
  };

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const days = getDaysInMonth(currentDate);

  if (!user) return <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center text-gray-500">Loading...</div>;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Calendar className="text-sky-500" size={20} />Daily Availability</h2>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))} className="p-2 hover:bg-gray-100 rounded-lg transition-all"><ChevronLeft className="text-gray-600" size={20} /></button>
          <span className="text-gray-900 font-medium min-w-[140px] text-center">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</span>
          <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))} className="p-2 hover:bg-gray-100 rounded-lg transition-all"><ChevronRight className="text-gray-600" size={20} /></button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => <div key={i} className="p-2 text-center text-xs font-medium text-gray-500">{day}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1 mb-4">
        {days.map((day, index) => {
          if (!day) return <div key={`empty-${index}`} className="p-2"></div>;
          const dateStr = formatDate(day);
          const dayAvailability = availability[dateStr];
          const isUnavailable = dayAvailability && !dayAvailability.is_available;
          const isPast = new Date(dateStr) < new Date(new Date().toISOString().split('T')[0]);
          
          return (
            <button key={`day-${dateStr}`} onClick={() => !isPast && handleDateClick(day)} disabled={isPast}
              className={`p-1 text-xs rounded-lg transition-all flex flex-col items-center justify-center h-12 sm:h-14 ${
                isPast ? 'text-gray-300 cursor-not-allowed' :
                selectedDate === dateStr ? 'bg-sky-500 text-white ring-2 ring-sky-300' :
                isUnavailable ? 'bg-red-50 text-red-600 hover:bg-red-100' :
                dayAvailability?.is_available ? 'bg-sky-50 text-sky-600 hover:bg-sky-100' :
                'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}>
              <span className="font-medium">{day}</span>
              {dayAvailability?.is_available && <span className="text-[10px] opacity-70">{dayAvailability.bottle_limit}b</span>}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h3 className="font-medium text-gray-900 mb-3">{selectedDate}</h3>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={isAvailable} onChange={() => setIsAvailable(true)} className="accent-sky-500" />
                <span className="text-gray-700 text-sm">Available</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={!isAvailable} onChange={() => setIsAvailable(false)} className="accent-red-500" />
                <span className="text-gray-700 text-sm">Unavailable</span>
              </label>
            </div>
            {isAvailable && (
              <div>
                <label className="block text-sm text-gray-600 mb-1">Bottle Limit</label>
                <input type="number" value={bottleLimit} onChange={(e) => setBottleLimit(parseInt(e.target.value))} min="1"
                  className="w-24 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" />
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={handleSave} disabled={loading} className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-lg disabled:opacity-50 transition-all">{loading ? 'Saving...' : 'Save'}</button>
              <button onClick={() => setSelectedDate(null)} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-sky-100 rounded"></span>Available</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-red-100 rounded"></span>Unavailable</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-gray-100 rounded"></span>Not Set</span>
      </div>
    </div>
  );
}
