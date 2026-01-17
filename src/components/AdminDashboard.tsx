import React, { useState, useEffect } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext';
import { Check, X, BarChart3, Shield, AlertCircle, ArrowLeft } from 'lucide-react';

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
  created_by?: number;
  supplier_name?: string;
};

type AdminDashboardProps = {
  onBack: () => void;
};

type ReportData = {
  [supplierName: string]: {
    daily: { [key: string]: number };
    weekly: { [key: string]: number };
    monthly: { [key: string]: number };
    total: number;
  };
};

export function AdminDashboard({ onBack }: AdminDashboardProps) {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'suppliers' | 'customers' | 'reports'>('suppliers');
  const [suppliers, setSuppliers] = useState<Profile[]>([]);
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [reports, setReports] = useState<ReportData>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [suppliersData, customersData, logsData] = await Promise.all([
        api.getSuppliers(),
        api.getCustomers(),
        api.getDeliveryLogs()
      ]);
      
      setSuppliers(suppliersData);
      setCustomers(customersData);
      generateReports(logsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  };

  const generateReports = (logs: any[]) => {
    const reportData: ReportData = {};

    logs.forEach((log) => {
      const date = new Date(log.delivery_date);
      const dayKey = date.toISOString().split('T')[0];
      const weekKey = `Week of ${new Date(date.setDate(date.getDate() - date.getDay())).toISOString().split('T')[0]}`;
      const monthKey = date.toLocaleString('default', { month: 'long', year: 'numeric' });

      const supplierName = log.supplier_name || 'Unknown Supplier';

      if (!reportData[supplierName]) {
        reportData[supplierName] = {
          daily: {},
          weekly: {},
          monthly: {},
          total: 0,
        };
      }

      reportData[supplierName].daily[dayKey] = (reportData[supplierName].daily[dayKey] || 0) + log.delivered_quantity_liters;
      reportData[supplierName].weekly[weekKey] = (reportData[supplierName].weekly[weekKey] || 0) + log.delivered_quantity_liters;
      reportData[supplierName].monthly[monthKey] = (reportData[supplierName].monthly[monthKey] || 0) + log.delivered_quantity_liters;
      reportData[supplierName].total += log.delivered_quantity_liters;
    });

    setReports(reportData);
  };

  const handleApproveSupplier = async (supplierId: number) => {
    await api.updateUserStatus(supplierId, 'approved');
    await fetchData();
  };

  const handleRejectSupplier = async (supplierId: number) => {
    await api.updateUserStatus(supplierId, 'rejected');
    await fetchData();
  };

  const handleSuspendUser = async (userId: number, isSuspended: boolean) => {
    await api.suspendUser(userId, !isSuspended);
    await fetchData();
  };

  const handleDeleteCustomer = async (userId: number) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      await api.deleteUser(userId);
      await fetchData();
    }
  };

  const handleDeleteSupplier = async (userId: number) => {
    if (confirm('Are you sure you want to delete this supplier?')) {
      await api.deleteUser(userId);
      await fetchData();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
              <p className="text-gray-600">System Management</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="flex gap-4 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('suppliers')}
            className={`px-6 py-2 rounded-lg font-medium transition whitespace-nowrap ${
              activeTab === 'suppliers'
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Suppliers
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-6 py-2 rounded-lg font-medium transition whitespace-nowrap ${
              activeTab === 'customers'
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Customers
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition whitespace-nowrap ${
              activeTab === 'reports'
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <BarChart3 size={18} />
            Delivery Reports
          </button>
        </div>

        {activeTab === 'suppliers' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Supplier Management</h2>
              <CreateSupplierForm onSuccess={fetchData} />
            </div>
            {loading ? (
              <p className="text-gray-600">Loading...</p>
            ) : suppliers.length === 0 ? (
              <p className="text-gray-600">No suppliers</p>
            ) : (
              <div className="space-y-4">
                {suppliers.map((supplier) => (
                  <div key={supplier.id} className="bg-white rounded-lg shadow p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Business Name</p>
                        <p className="font-semibold text-gray-800">{supplier.full_name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Username</p>
                        <p className="font-semibold text-gray-800">@{supplier.username}</p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-600">Address</p>
                        <p className="font-semibold text-gray-800">{supplier.address}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                      <div className="flex gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          supplier.status === 'approved' ? 'bg-green-100 text-green-800' :
                          supplier.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {supplier.status}
                        </span>
                        {supplier.is_suspended && (
                          <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 flex items-center gap-1">
                            <Shield size={14} />
                            Suspended
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3 flex-wrap">
                      {supplier.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveSupplier(supplier.id)}
                            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2 rounded-lg transition"
                          >
                            <Check size={18} />
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectSupplier(supplier.id)}
                            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg transition"
                          >
                            <X size={18} />
                            Reject
                          </button>
                        </>
                      )}
                      <EditSupplierForm supplier={supplier} onSuccess={fetchData} />
                      <button
                        onClick={() => handleDeleteSupplier(supplier.id)}
                        className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg transition"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => handleSuspendUser(supplier.id, supplier.is_suspended || false)}
                        className={`flex items-center gap-2 font-medium px-4 py-2 rounded-lg transition ${
                          supplier.is_suspended
                            ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                            : 'bg-orange-600 hover:bg-orange-700 text-white'
                        }`}
                      >
                        <Shield size={18} />
                        {supplier.is_suspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'customers' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Customer Management</h2>
              <CreateCustomerForm onSuccess={fetchData} suppliers={suppliers} isAdmin={true} />
            </div>
            {loading ? (
              <p className="text-gray-600">Loading...</p>
            ) : customers.length === 0 ? (
              <p className="text-gray-600">No customers</p>
            ) : (
              <div className="space-y-6">
                {/* Group customers by supplier */}
                {suppliers.map(supplier => {
                  const supplierCustomers = customers.filter(c => c.created_by === supplier.id);
                  if (supplierCustomers.length === 0) return null;
                  return (
                    <div key={supplier.id} className="border rounded-lg p-4">
                      <h3 className="text-md font-semibold text-gray-700 mb-3">Customers of {supplier.full_name}</h3>
                      <div className="space-y-4">
                        {supplierCustomers.map((customer) => (
                          <CustomerCard key={customer.id} customer={customer} onEdit={fetchData} onDelete={handleDeleteCustomer} onSuspend={handleSuspendUser} />
                        ))}
                      </div>
                    </div>
                  );
                })}
                
                {/* Unassigned customers */}
                {(() => {
                  const unassignedCustomers = customers.filter(c => !c.created_by);
                  if (unassignedCustomers.length === 0) return null;
                  return (
                    <div className="border rounded-lg p-4">
                      <h3 className="text-md font-semibold text-gray-700 mb-3">Unassigned Customers</h3>
                      <div className="space-y-4">
                        {unassignedCustomers.map((customer) => (
                          <CustomerCard key={customer.id} customer={customer} onEdit={fetchData} onDelete={handleDeleteCustomer} onSuspend={handleSuspendUser} />
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* Move old customer mapping code to CustomerCard component */}


        {activeTab === 'reports' && (
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Delivery Reports by Supplier</h2>
            {loading ? (
              <p className="text-gray-600">Loading...</p>
            ) : Object.keys(reports).length === 0 ? (
              <p className="text-gray-600">No delivery data</p>
            ) : (
              <div className="space-y-8">
                {Object.entries(reports).map(([supplierName, data]) => (
                  <div key={supplierName} className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b">
                      <h3 className="text-xl font-semibold text-gray-800">{supplierName}</h3>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Total Delivered</p>
                        <p className="text-2xl font-bold text-blue-600">{data.total}L</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <h4 className="font-semibold text-gray-800 mb-3">Daily</h4>
                        <div className="space-y-2">
                          {Object.entries(data.daily).slice(0, 5).map(([date, qty]) => (
                            <div key={date} className="flex justify-between">
                              <span className="text-gray-600">{date}</span>
                              <span className="font-semibold text-gray-800">{qty}L</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-800 mb-3">Weekly</h4>
                        <div className="space-y-2">
                          {Object.entries(data.weekly).map(([week, qty]) => (
                            <div key={week} className="flex justify-between">
                              <span className="text-gray-600 text-sm">{week}</span>
                              <span className="font-semibold text-gray-800">{qty}L</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-800 mb-3">Monthly</h4>
                        <div className="space-y-2">
                          {Object.entries(data.monthly).map(([month, qty]) => (
                            <div key={month} className="flex justify-between">
                              <span className="text-gray-600">{month}</span>
                              <span className="font-semibold text-gray-800">{qty}L</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function CreateSupplierForm({ onSuccess }: { onSuccess: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', username: '', full_name: '', address: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createUser({ ...formData, role: 'supplier' });
      setShowForm(false);
      setFormData({ email: '', password: '', username: '', full_name: '', address: '' });
      onSuccess();
    } catch (error) {
      alert(error.message);
    }
    setLoading(false);
  };

  if (!showForm) {
    return (
      <button onClick={() => setShowForm(true)} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
        Add Supplier
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Create Supplier</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="password" placeholder="Password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="text" placeholder="Business Name" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="text" placeholder="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full p-2 border rounded" required />
          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:opacity-50">
              {loading ? 'Creating...' : 'Create'}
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
    } catch (error) {
      alert(error.message);
    }
    setLoading(false);
  };

  if (!showForm) {
    return (
      <button onClick={() => setShowForm(true)} className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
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

function EditSupplierForm({ supplier, onSuccess }: { supplier: Profile, onSuccess: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ username: supplier.username, full_name: supplier.full_name, address: supplier.address });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.updateUser(supplier.id, formData);
      setShowForm(false);
      onSuccess();
    } catch (error) {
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
        <h3 className="text-lg font-semibold mb-4">Edit Supplier</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="text" placeholder="Business Name" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full p-2 border rounded" required />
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

function CustomerCard({ customer, onEdit, onDelete, onSuspend }: { customer: Profile, onEdit: () => void, onDelete: (id: number) => void, onSuspend: (id: number, suspended: boolean) => void }) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-600">Name</p>
          <p className="font-semibold text-gray-800">{customer.full_name}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Username</p>
          <p className="font-semibold text-gray-800">@{customer.username}</p>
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
                <Shield size={14} />
                Suspended
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-600">Address</p>
          <p className="font-semibold text-gray-800">{customer.address}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Assigned Supplier</p>
          <p className="font-semibold text-gray-800">{customer.supplier_name || 'Unassigned'}</p>
        </div>
      </div>

      <div className="flex gap-2">
        <EditCustomerForm customer={customer} onSuccess={onEdit} />
        <button
          onClick={() => onDelete(customer.id)}
          className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg transition"
        >
          Delete
        </button>
        <button
          onClick={() => onSuspend(customer.id, customer.is_suspended || false)}
          className={`flex-1 font-medium px-4 py-2 rounded-lg transition ${
            customer.is_suspended
              ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
              : 'bg-orange-600 hover:bg-orange-700 text-white'
          }`}
        >
          <Shield size={18} />
          {customer.is_suspended ? 'Unsuspend' : 'Suspend'}
        </button>
      </div>
    </div>
  );
}

function CreateCustomerForm({ onSuccess, suppliers, isAdmin }: { onSuccess: () => void, suppliers: Profile[], isAdmin: boolean }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', username: '', full_name: '', address: '', supplier_id: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isAdmin) {
        await api.createUser({ ...formData, role: 'user', supplier_id: formData.supplier_id || null });
      } else {
        await api.createCustomer(formData);
      }
      setShowForm(false);
      setFormData({ email: '', password: '', username: '', full_name: '', address: '', supplier_id: '' });
      onSuccess();
    } catch (error) {
      alert(error.message);
    }
    setLoading(false);
  };

  if (!showForm) {
    return (
      <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
        Add Customer
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Create Customer</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="password" placeholder="Password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="text" placeholder="Full Name" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full p-2 border rounded" required />
          <input type="text" placeholder="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full p-2 border rounded" required />
          {isAdmin && (
            <select value={formData.supplier_id} onChange={(e) => setFormData({...formData, supplier_id: e.target.value})} className="w-full p-2 border rounded">
              <option value="">No Supplier</option>
              {suppliers.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
            </select>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Creating...' : 'Create'}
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