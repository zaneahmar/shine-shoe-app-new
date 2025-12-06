// API Base URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Helper function for API requests
const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  try {
    const response = await fetch(url, { ...defaultOptions, ...options });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error: ${endpoint}`, error);
    throw error;
  }
};

// Product API
export const productAPI = {
  getAll: () => apiCall('/products'),
  getById: (id) => apiCall(`/products/${id}`),
  create: (data) => apiCall('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/products/${id}`, {
    method: 'DELETE',
  }),
};

// Customer API
export const customerAPI = {
  getAll: () => apiCall('/customers'),
  getById: (id) => apiCall(`/customers/${id}`),
  create: (data) => apiCall('/customers', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/customers/${id}`, {
    method: 'DELETE',
  }),
};

// Order API
export const orderAPI = {
  getAll: () => apiCall('/orders'),
  getById: (id) => apiCall(`/orders/${id}`),
  getByCustomerId: (customerId) => apiCall(`/orders/customer/${customerId}`),
  create: (data) => apiCall('/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/orders/${id}`, {
    method: 'DELETE',
  }),
};

// Inventory API
export const inventoryAPI = {
  getAll: () => apiCall('/inventory'),
  getByProductId: (productId) => apiCall(`/inventory/${productId}`),
  create: (data) => apiCall('/inventory', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (productId, data) => apiCall(`/inventory/${productId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (productId) => apiCall(`/inventory/${productId}`, {
    method: 'DELETE',
  }),
};

// Sales API
export const salesAPI = {
  getAll: () => apiCall('/sales'),
  getByDateRange: (startDate, endDate) => 
    apiCall(`/sales/date-range?startDate=${startDate}&endDate=${endDate}`),
  getSummary: () => apiCall('/sales/summary'),
  create: (data) => apiCall('/sales', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/sales/${id}`, {
    method: 'DELETE',
  }),
};

// Billing API
export const billingAPI = {
  getAll: () => apiCall('/billing'),
  getById: (id) => apiCall(`/billing/${id}`),
  getByCustomerId: (customerId) => apiCall(`/billing/customer/${customerId}`),
  getDetails: (id) => apiCall(`/billing/details/${id}`),
  downloadPDF: async (id, invoiceNumber) => {
    const url = `${API_BASE_URL}/billing/download/${id}`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const blob = await response.blob();
      const urlBlob = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlBlob;
      link.download = `invoice-${invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(urlBlob);
    } catch (error) {
      console.error(`Download Error: ${id}`, error);
      throw error;
    }
  },
  create: (data) => apiCall('/billing', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiCall(`/billing/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiCall(`/billing/${id}`, {
    method: 'DELETE',
  }),
};

// Health check
export const healthCheck = () => apiCall('/health');
