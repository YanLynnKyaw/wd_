const API_BASE = '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  async login(email, password) {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    localStorage.setItem('token', data.token);
    return data;
  },

  async createUser(userData) {
    const response = await fetch(`${API_BASE}/admin/create-user`, {
      method: 'POST',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async createCustomer(userData) {
    const response = await fetch(`${API_BASE}/supplier/create-customer`, {
      method: 'POST',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async getSuppliers() {
    const response = await fetch(`${API_BASE}/users/suppliers`, {
      headers: getAuthHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async getCustomers() {
    const response = await fetch(`${API_BASE}/users/customers`, {
      headers: getAuthHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async getCustomersGrouped() {
    const [customers, suppliers] = await Promise.all([
      this.getCustomers(),
      this.getSuppliers()
    ]);
    
    const grouped = {};
    suppliers.forEach(supplier => {
      grouped[supplier.id] = {
        supplier,
        customers: customers.filter(c => c.created_by === supplier.id)
      };
    });
    
    // Unassigned customers
    grouped['unassigned'] = {
      supplier: { full_name: 'Unassigned' },
      customers: customers.filter(c => !c.created_by)
    };
    
    return grouped;
  },

  async updateUserStatus(userId, status) {
    const response = await fetch(`${API_BASE}/users/${userId}/status`, {
      method: 'PUT',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async suspendUser(userId, is_suspended) {
    const response = await fetch(`${API_BASE}/users/${userId}/suspend`, {
      method: 'PUT',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_suspended })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async getDeliveryLogs() {
    const response = await fetch(`${API_BASE}/delivery-logs`, {
      headers: getAuthHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async deleteUser(userId) {
    const response = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async updateUser(userId, userData) {
    const response = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'PUT',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async getWaterRequests() {
    const response = await fetch(`${API_BASE}/water-requests`, {
      headers: getAuthHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async createWaterRequest(requestData) {
    const response = await fetch(`${API_BASE}/water-requests`, {
      method: 'POST',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(requestData)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async updateRequestStatus(requestId, status) {
    const response = await fetch(`${API_BASE}/water-requests/${requestId}/status`, {
      method: 'PUT',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async getSupplierSettings() {
    const response = await fetch(`${API_BASE}/supplier-settings`, {
      headers: getAuthHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async saveSupplierSettings(settings) {
    const response = await fetch(`${API_BASE}/supplier-settings`, {
      method: 'POST',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async getDailyAvailability(supplierId) {
    const response = await fetch(`${API_BASE}/daily-availability/${supplierId}`, {
      headers: getAuthHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async saveDailyAvailability(date, is_available, bottle_limit) {
    const response = await fetch(`${API_BASE}/daily-availability`, {
      method: 'POST',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, is_available, bottle_limit })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  },

  async checkAvailability(date) {
    const response = await fetch(`${API_BASE}/check-availability/${date}`, {
      headers: getAuthHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  }
};