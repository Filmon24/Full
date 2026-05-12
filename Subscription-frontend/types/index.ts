export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'viewer' | 'finance';
  organisationId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  name: string;
  price: number;
  currency: 'USD' | 'EUR' | 'GBP' | 'JPY' | 'AUD' | 'CAD';
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  category: 'entertainment' | 'education' | 'productivity' | 'health' | 'other';
  paymentMethod: string;
  status: 'active' | 'inactive' | 'canceled';
  startDate: string;
  renewalDate: string;
  userId: string | null;
  organisationId: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    name: string;
    email: string;
  };
}

export interface Organisation {
  id: string;
  name: string;
  billingEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
  };
}

export interface ApiError {
  success: false;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  workflowRunId?: string;
}
