const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Types
export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image_url: string;
  sku: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  total_amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'manager';
  created_at?: string;
}

export interface AuthResponse {
  token: string;
  user: AdminUser;
  message: string;
}

// Helper function for API calls
const apiCall = async (
  endpoint: string,
  method: string = 'GET',
  body?: any,
  token?: string
) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `Request failed with status ${response.status}`);
  }

  return response.json();
};

// Auth API
export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    return apiCall('/auth/login', 'POST', { email, password });
  },

  register: async (email: string, password: string, role: string = 'admin'): Promise<AuthResponse> => {
    return apiCall('/auth/register', 'POST', { email, password, role });
  },
};

// Products API
export const productsApi = {
  getAll: async (): Promise<Product[]> => {
    return apiCall('/products');
  },

  getById: async (id: string): Promise<Product> => {
    return apiCall(`/products/${id}`);
  },

  create: async (product: Omit<Product, '_id' | 'created_at' | 'updated_at'>, token: string): Promise<Product> => {
    return apiCall('/products', 'POST', product, token);
  },

  update: async (id: string, product: Partial<Product>, token: string): Promise<Product> => {
    return apiCall(`/products/${id}`, 'PUT', product, token);
  },

  delete: async (id: string, token: string): Promise<void> => {
    return apiCall(`/products/${id}`, 'DELETE', undefined, token);
  },
};

// Orders API
export const ordersApi = {
  getAll: async (): Promise<Order[]> => {
    return apiCall('/orders');
  },

  getById: async (id: string): Promise<Order> => {
    return apiCall(`/orders/${id}`);
  },

  updateStatus: async (id: string, status: Order['status'], token: string): Promise<Order> => {
    return apiCall(`/orders/${id}/status`, 'PUT', { status }, token);
  },

  bulkUpdateStatus: async (ids: string[], status: Order['status'], token: string): Promise<void> => {
    return apiCall('/orders/bulk/status', 'PUT', { ids, status }, token);
  },
};

// Stats API
export const statsApi = {
  getDashboardStats: async () => {
    return apiCall('/stats/dashboard');
  },
};
