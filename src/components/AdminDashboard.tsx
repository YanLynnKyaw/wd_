import React, { useState, useEffect } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext';
import { Check, X, BarChart3, Shield, AlertCircle, Users, Droplets, ChevronDown, ChevronRight } from 'lucide-react';

type Profile = {
  id: number; email: string; username: string; full_name: string; address: string;
  role: 'user' | 'supplier' | 'admin'; status: 'pending' | 'approved' | 'rejected';
  is_suspended: boolean; created_at: string; created_by?: number; supplier_name?: string;
};
type AdminDashboardProps = { onBack: () => void };
type ReportData = { [supplierName: string]: { daily: { [key: string]: number }; weekly: { [key: string]: number }; monthly: { [key: string]: number }; total: number; details: { [date: string]: string[] }; }; };

export function AdminDashboard({ onBack }: AdminDashboardProps) {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'suppliers' | 'customers' | 'reports'>('suppliers');
  const [suppliers, setSuppliers] = useState<Profile[]>([]);
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [reports, setReports] = useState<ReportData>({});
  const [loading, setLoading] = useState(true);
  const [expandedSuppliers, setExpandedSuppliers] = useState<Set<number>>(new Set());
  const [reportView, setReportView] = useState<{ level: 'suppliers' | 'months' | 'weeks' | 'days' | 'details', supplier?: string, month?: string, week?: string, day?: string }>({ level: 'suppliers' });
  const [deliveryLogs, setDeliveryLogs] = useState<any[]>([]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [suppliersData, customersData, logsData] = await Promise.all([api.getSuppliers(), api.getCustomers(), api.getDeliveryLogs()]);
      setSuppliers(suppliersData); setCustomers(customersData); setDeliveryLogs(logsData); generateReports(logsData);
    } catch (error) { console.error('Error:', error); }
    setLoading(false);
  };

  const generateReports = (logs: any[]) => {
    const reportData: ReportData = {};
    logs.forEach((log) => {
      const date = new Date(log.delivery_date);
      const dayKey = date.toISOString().split('T')[0];
      const weekKey = `Week of ${new Date(date.setDate(date.getDate() - date.getDay())).toISOString().split('T')[0]}`;
      const monthKey = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      const supplierName = log.supplier_name || 'Unknown';
      const bottles = log.delivered_quantity_liters / 20;
      if (!reportData[supplierName]) reportData[supplierName] = { daily: {}, weekly: {}, monthly: {}, total: 0, details: {} };
      reportData[supplierName].daily[dayKey] = (reportData[supplierName].daily[dayKey] || 0) + bottles;
      reportData[supplierName].weekly[weekKey] = (reportData[supplierName].weekly[weekKey] || 0) + bottles;
      reportData[supplierName].monthly[monthKey] = (reportData[supplierName].monthly[monthKey] || 0) + bottles;
      reportData[supplierName].total += bottles;
      if (!reportData[supplierName].details[dayKey]) reportData[supplierName].details[dayKey] = [];
      reportData[supplierName].details[dayKey].push(dayKey);
    });
    setReports(reportData);
  };

  const handleApproveSupplier = async (id: number) => { await api.updateUserStatus(id, 'approved'); await fetchData(); };
  const handleRejectSupplier = async (id: number) => { await api.updateUserStatus(id, 'rejected'); await fetchData(); };
  const handleSuspendUser = async (id: number, isSuspended: boolean) => { await api.suspendUser(id, !isSuspended); await fetchData(); };
  const handleDeleteCustomer = async (id: number) => { if (confirm('Delete?')) { await api.deleteUser(id); await fetchData(); } };
  const handleDeleteSupplier = async (id: number) => { if (confirm('Delete?')) { await api.deleteUser(id); await fetchData(); } };

  const pendingSuppliers = suppliers.filter(s => s.status === 'pending').length;
  const totalBottles = Object.values(reports).reduce((sum, r) => sum + r.total, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 text-sm hidden sm:block">{profile?.full_name}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-semibold">{profile?.full_name?.charAt(0) || 'A'}</div>
        </div>
      </header> */}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-gray-200 rounded-2xl p-4"><div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center mb-3"><Users className="text-sky-500" size={20} /></div><p className="text-2xl font-bold text-gray-900">{suppliers.length}</p><p className="text-gray-500 text-sm">Suppliers</p></div>
          <div className="bg-white border border-gray-200 rounded-2xl p-4"><div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mb-3"><AlertCircle className="text-amber-500" size={20} /></div><p className="text-2xl font-bold text-gray-900">{pendingSuppliers}</p><p className="text-gray-500 text-sm">Pending</p></div>
          <div className="bg-white border border-gray-200 rounded-2xl p-4"><div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-3"><Users className="text-emerald-500" size={20} /></div><p className="text-2xl font-bold text-gray-900">{customers.length}</p><p className="text-gray-500 text-sm">Customers</p></div>
          <div className="bg-white border border-gray-200 rounded-2xl p-4"><div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center mb-3"><Droplets className="text-sky-500" size={20} /></div><p className="text-2xl font-bold text-gray-900">{totalBottles}</p><p className="text-gray-500 text-sm">Bottles</p></div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {(['suppliers', 'customers', 'reports'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl font-medium transition-all whitespace-nowrap ${activeTab === tab ? 'bg-sky-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {tab === 'suppliers' && <Users size={18} />}{tab === 'customers' && <Users size={18} />}{tab === 'reports' && <BarChart3 size={18} />}
              <span className="hidden sm:inline capitalize">{tab}</span>
            </button>
          ))}
        </div>

        {activeTab === 'suppliers' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center"><h2 className="text-lg font-semibold text-gray-900">Suppliers</h2><CreateSupplierForm onSuccess={fetchData} /></div>
            {loading ? <div className="text-center py-12 text-gray-500">Loading...</div> : suppliers.length === 0 ? <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center text-gray-500">No suppliers</div> : (
              <div className="grid gap-4">{suppliers.map((s) => (
                <div key={s.id} className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 hover:shadow-md transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-semibold shrink-0">{s.full_name.charAt(0)}</div>
                      <div className="min-w-0"><h3 className="font-semibold text-gray-900 truncate">{s.full_name}</h3><p className="text-gray-500 text-sm truncate">@{s.username}</p><p className="text-gray-400 text-xs truncate">{s.address}</p></div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${s.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : s.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>{s.status}</span>
                      {s.is_suspended && <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600">Suspended</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4 flex-wrap">
                    {s.status === 'pending' && <><button onClick={() => handleApproveSupplier(s.id)} className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-sm hover:bg-emerald-100 flex items-center gap-1"><Check size={14}/>Approve</button><button onClick={() => handleRejectSupplier(s.id)} className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200 flex items-center gap-1"><X size={14}/>Reject</button></>}
                    <EditSupplierForm supplier={s} onSuccess={fetchData} />
                    <button onClick={() => handleSuspendUser(s.id, s.is_suspended)} className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 ${s.is_suspended ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'}`}><Shield size={14}/>{s.is_suspended ? 'Unsuspend' : 'Suspend'}</button>
                    <button onClick={() => handleDeleteSupplier(s.id)} className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm hover:bg-red-100 flex items-center gap-1"><X size={14}/>Delete</button>
                  </div>
                </div>
              ))}</div>
            )}
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center"><h2 className="text-lg font-semibold text-gray-900">Customers</h2><CreateCustomerForm onSuccess={fetchData} suppliers={suppliers} isAdmin={true} /></div>
            {loading ? <div className="text-center py-12 text-gray-500">Loading...</div> : customers.length === 0 ? <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center text-gray-500">No customers</div> : (
              <div className="space-y-4">
                {suppliers.map(supplier => {
                  const supplierCustomers = customers.filter(c => c.created_by === supplier.id);
                  if (supplierCustomers.length === 0) return null;
                  const isExpanded = expandedSuppliers.has(supplier.id);
                  return (
                    <div key={supplier.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                      <button onClick={() => { const n = new Set(expandedSuppliers); isExpanded ? n.delete(supplier.id) : n.add(supplier.id); setExpandedSuppliers(n); }} className="w-full bg-gray-50 hover:bg-gray-100 px-4 sm:px-5 py-4 transition-all">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3"><div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center text-sky-600 font-semibold">{supplier.full_name.charAt(0)}</div><div className="text-left"><h3 className="font-semibold text-gray-900">{supplier.full_name}</h3><p className="text-gray-500 text-sm">{supplierCustomers.length} customer{supplierCustomers.length !== 1 ? 's' : ''}</p></div></div>
                          {isExpanded ? <ChevronDown className="text-gray-400" size={20} /> : <ChevronRight className="text-gray-400" size={20} />}
                        </div>
                      </button>
                      {isExpanded && <div className="p-4 sm:p-5 space-y-3 bg-gray-50/50">{supplierCustomers.map((c) => <CustomerCard key={c.id} customer={c} onEdit={fetchData} onDelete={handleDeleteCustomer} onSuspend={handleSuspendUser} />)}</div>}
                    </div>
                  );
                })}
                {(() => {
                  const unassigned = customers.filter(c => !c.created_by);
                  if (unassigned.length === 0) return null;
                  const isExpanded = expandedSuppliers.has(-1);
                  return (
                    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                      <button onClick={() => { const n = new Set(expandedSuppliers); isExpanded ? n.delete(-1) : n.add(-1); setExpandedSuppliers(n); }} className="w-full bg-gray-50 hover:bg-gray-100 px-4 sm:px-5 py-4 transition-all">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3"><div className="w-10 h-10 bg-gray-200 rounded-xl flex items-center justify-center text-gray-600">?</div><div className="text-left"><h3 className="font-semibold text-gray-900">Unassigned</h3><p className="text-gray-500 text-sm">{unassigned.length} customer{unassigned.length !== 1 ? 's' : ''}</p></div></div>
                          {isExpanded ? <ChevronDown className="text-gray-400" size={20} /> : <ChevronRight className="text-gray-400" size={20} />}
                        </div>
                      </button>
                      {isExpanded && <div className="p-4 sm:p-5 space-y-3 bg-gray-50/50">{unassigned.map((c) => <CustomerCard key={c.id} customer={c} onEdit={fetchData} onDelete={handleDeleteCustomer} onSuspend={handleSuspendUser} />)}</div>}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm flex-wrap">
              <button onClick={() => setReportView({ level: 'suppliers' })} className={reportView.level === 'suppliers' ? 'text-sky-600 font-semibold' : 'text-gray-500 hover:text-gray-700'}>Suppliers</button>
              {reportView.supplier && <><span className="text-gray-300">/</span><button onClick={() => setReportView({ level: 'months', supplier: reportView.supplier })} className={reportView.level === 'months' ? 'text-sky-600 font-semibold' : 'text-gray-500 hover:text-gray-700'}>{reportView.supplier}</button></>}
              {reportView.month && <><span className="text-gray-300">/</span><button onClick={() => setReportView({ level: 'weeks', supplier: reportView.supplier, month: reportView.month })} className={reportView.level === 'weeks' ? 'text-sky-600 font-semibold' : 'text-gray-500 hover:text-gray-700'}>{reportView.month}</button></>}
              {reportView.week && <><span className="text-gray-300">/</span><button onClick={() => setReportView({ level: 'days', supplier: reportView.supplier, month: reportView.month, week: reportView.week })} className={reportView.level === 'days' ? 'text-sky-600 font-semibold' : 'text-gray-500 hover:text-gray-700'}>{reportView.week.replace('Week of ', 'Week ')}</button></>}
              {reportView.day && <><span className="text-gray-300">/</span><span className="text-sky-600 font-semibold">{new Date(reportView.day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></>}
            </div>

            {loading ? <div className="text-center py-12 text-gray-500">Loading...</div> : Object.keys(reports).length === 0 ? <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center text-gray-500">No delivery data</div> : (<>
              {reportView.level === 'suppliers' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(reports).map(([name, data]) => (
                    <button key={name} onClick={() => setReportView({ level: 'months', supplier: name })} className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md transition-all text-left">
                      <div className="flex items-center gap-3 mb-3"><div className="w-12 h-12 bg-sky-50 rounded-xl flex items-center justify-center text-sky-600 font-semibold">{name.charAt(0)}</div><div><h3 className="font-semibold text-gray-900">{name}</h3><p className="text-gray-500 text-sm">View details</p></div></div>
                      <div className="bg-sky-50 rounded-xl p-3"><p className="text-gray-500 text-xs">Total Delivered</p><p className="text-2xl font-bold text-sky-600">{data.total}B</p></div>
                    </button>
                  ))}
                </div>
              )}
              {reportView.level === 'months' && reportView.supplier && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(reports[reportView.supplier].monthly).map(([month, qty]) => (
                    <button key={month} onClick={() => setReportView({ level: 'weeks', supplier: reportView.supplier, month })} className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md transition-all text-left">
                      <div className="flex items-center gap-3 mb-3"><div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">📅</div><div><h3 className="font-semibold text-gray-900">{month}</h3><p className="text-gray-500 text-sm">View weeks</p></div></div>
                      <div className="bg-emerald-50 rounded-xl p-3"><p className="text-gray-500 text-xs">Total Bottles</p><p className="text-2xl font-bold text-emerald-600">{qty}B</p></div>
                    </button>
                  ))}
                </div>
              )}
              {reportView.level === 'weeks' && reportView.supplier && reportView.month && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(reports[reportView.supplier].weekly).filter(([week]) => { const d = new Date(week.replace('Week of ', '')); return d.toLocaleString('default', { month: 'long', year: 'numeric' }) === reportView.month; }).map(([week, qty]) => (
                    <button key={week} onClick={() => setReportView({ level: 'days', supplier: reportView.supplier, month: reportView.month, week })} className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md transition-all text-left">
                      <div className="flex items-center gap-3 mb-3"><div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">📊</div><div><h3 className="font-semibold text-gray-900">Week of {new Date(week.replace('Week of ', '')).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</h3><p className="text-gray-500 text-sm">View days</p></div></div>
                      <div className="bg-amber-50 rounded-xl p-3"><p className="text-gray-500 text-xs">Total Bottles</p><p className="text-2xl font-bold text-amber-600">{qty}B</p></div>
                    </button>
                  ))}
                </div>
              )}
              {reportView.level === 'days' && reportView.supplier && reportView.week && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {Object.entries(reports[reportView.supplier].daily).filter(([date]) => { const d = new Date(date); const ws = new Date(reportView.week!.replace('Week of ', '')); const we = new Date(ws); we.setDate(ws.getDate() + 6); return d >= ws && d <= we; }).map(([date, qty]) => (
                    <button key={date} onClick={() => setReportView({ level: 'details', supplier: reportView.supplier, month: reportView.month, week: reportView.week, day: date })} className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-md transition-all text-left">
                      <div className="flex items-center gap-2 mb-2"><div className="w-10 h-10 bg-sky-50 rounded-lg flex items-center justify-center text-sky-600">📦</div><div><h3 className="font-semibold text-sm text-gray-900">{new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}</h3><p className="text-gray-500 text-xs">{new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p></div></div>
                      <div className="bg-sky-50 rounded-lg p-2 text-center"><p className="text-xl font-bold text-sky-600">{qty}B</p></div>
                    </button>
                  ))}
                </div>
              )}
              {reportView.level === 'details' && reportView.supplier && reportView.day && (
                <div className="space-y-4">
                  <div className="bg-white border border-gray-200 rounded-2xl p-5"><h3 className="text-lg font-semibold text-gray-900">{new Date(reportView.day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</h3><p className="text-gray-500 text-sm">Deliveries by {reportView.supplier}</p></div>
                  {deliveryLogs.filter(log => new Date(log.delivery_date).toISOString().split('T')[0] === reportView.day && log.supplier_name === reportView.supplier).map((log, i) => (
                    <div key={i} className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div><p className="text-gray-500 text-xs uppercase mb-1">Customer</p><p className="font-semibold text-gray-900">{log.customer_name}</p><p className="text-gray-500 text-sm">{log.customer_address}</p></div>
                        <div><p className="text-gray-500 text-xs uppercase mb-1">Bottles</p><p className="text-2xl font-bold text-sky-600">{log.delivered_quantity_liters / 20}B</p></div>
                        <div><p className="text-gray-500 text-xs uppercase mb-1">Order Time</p><p className="text-gray-700 text-sm">{new Date(log.order_time).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p></div>
                        <div><p className="text-gray-500 text-xs uppercase mb-1">Delivered</p><p className="text-gray-700 text-sm">{new Date(log.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p></div>
                      </div>
                    </div>
                  ))}
                  {deliveryLogs.filter(log => new Date(log.delivery_date).toISOString().split('T')[0] === reportView.day && log.supplier_name === reportView.supplier).length === 0 && <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-gray-500">No details found</div>}
                </div>
              )}
            </>)}
          </div>
        )}
      </main>
    </div>
  );
}

function CreateSupplierForm({ onSuccess }: { onSuccess: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', username: '', full_name: '', address: '' });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try { await api.createUser({ ...formData, role: 'supplier' }); setShowForm(false); setFormData({ email: '', password: '', username: '', full_name: '', address: '' }); onSuccess(); } catch (err: any) { alert(err.message); }
    setLoading(false);
  };
  if (!showForm) return <button onClick={() => setShowForm(true)} className="bg-sky-500 hover:bg-sky-600 text-white font-medium px-4 py-2 rounded-xl transition-all text-sm">Add Supplier</button>;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Supplier</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="password" placeholder="Password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Business Name" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <div className="flex gap-3">
            <button type="submit" disabled={loading} className="flex-1 bg-sky-500 hover:bg-sky-600 text-white py-2.5 rounded-xl disabled:opacity-50 transition-all">{loading ? 'Creating...' : 'Create'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl transition-all">Cancel</button>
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
    e.preventDefault(); setLoading(true);
    try { await api.updateUser(supplier.id, formData); setShowForm(false); onSuccess(); } catch (err: any) { alert(err.message); }
    setLoading(false);
  };
  if (!showForm) return <button onClick={() => setShowForm(true)} className="px-3 py-1.5 bg-sky-50 text-sky-600 rounded-lg text-sm hover:bg-sky-100 transition-all">Edit</button>;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Supplier</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Business Name" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <div className="flex gap-3">
            <button type="submit" disabled={loading} className="flex-1 bg-sky-500 hover:bg-sky-600 text-white py-2.5 rounded-xl disabled:opacity-50 transition-all">{loading ? 'Saving...' : 'Save'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl transition-all">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CustomerCard({ customer, onEdit, onDelete, onSuspend }: { customer: Profile, onEdit: () => void, onDelete: (id: number) => void, onSuspend: (id: number, suspended: boolean) => void }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-semibold shrink-0">{customer.full_name.charAt(0)}</div>
          <div className="min-w-0"><h3 className="font-semibold text-gray-900 truncate">{customer.full_name}</h3><p className="text-gray-500 text-sm truncate">@{customer.username}</p><p className="text-gray-400 text-xs truncate">{customer.address}</p></div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${customer.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : customer.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>{customer.status}</span>
          {customer.is_suspended && <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600">Suspended</span>}
        </div>
      </div>
      <div className="flex gap-2 mt-3 flex-wrap">
        <EditCustomerForm customer={customer} onSuccess={onEdit} />
        <button onClick={() => onSuspend(customer.id, customer.is_suspended)} className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 ${customer.is_suspended ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'}`}><Shield size={14}/>{customer.is_suspended ? 'Unsuspend' : 'Suspend'}</button>
        <button onClick={() => onDelete(customer.id)} className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm hover:bg-red-100 flex items-center gap-1"><X size={14}/>Delete</button>
      </div>
    </div>
  );
}

function EditCustomerForm({ customer, onSuccess }: { customer: Profile, onSuccess: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ username: customer.username, full_name: customer.full_name, address: customer.address });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try { await api.updateUser(customer.id, formData); setShowForm(false); onSuccess(); } catch (err: any) { alert(err.message); }
    setLoading(false);
  };
  if (!showForm) return <button onClick={() => setShowForm(true)} className="px-3 py-1.5 bg-sky-50 text-sky-600 rounded-lg text-sm hover:bg-sky-100 transition-all">Edit</button>;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Customer</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Full Name" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <div className="flex gap-3">
            <button type="submit" disabled={loading} className="flex-1 bg-sky-500 hover:bg-sky-600 text-white py-2.5 rounded-xl disabled:opacity-50 transition-all">{loading ? 'Saving...' : 'Save'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl transition-all">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CreateCustomerForm({ onSuccess, suppliers, isAdmin }: { onSuccess: () => void, suppliers: Profile[], isAdmin: boolean }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', username: '', full_name: '', address: '', supplier_id: '' });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try { 
      if (isAdmin) await api.createUser({ ...formData, role: 'user', supplier_id: formData.supplier_id || null }); 
      else await api.createCustomer(formData);
      setShowForm(false); setFormData({ email: '', password: '', username: '', full_name: '', address: '', supplier_id: '' }); onSuccess(); 
    } catch (err: any) { alert(err.message); }
    setLoading(false);
  };
  if (!showForm) return <button onClick={() => setShowForm(true)} className="bg-sky-500 hover:bg-sky-600 text-white font-medium px-4 py-2 rounded-xl transition-all text-sm">Add Customer</button>;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Customer</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="password" placeholder="Password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Full Name" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          <input type="text" placeholder="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500" required />
          {isAdmin && <select value={formData.supplier_id} onChange={(e) => setFormData({...formData, supplier_id: e.target.value})} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500"><option value="">No Supplier</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}</select>}
          <div className="flex gap-3">
            <button type="submit" disabled={loading} className="flex-1 bg-sky-500 hover:bg-sky-600 text-white py-2.5 rounded-xl disabled:opacity-50 transition-all">{loading ? 'Creating...' : 'Create'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl transition-all">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
