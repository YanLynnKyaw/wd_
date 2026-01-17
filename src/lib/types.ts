// Type definitions for the water delivery system

export type User = {
  id: string;
  username: string;
  full_name: string;
  address: string;
  role: 'customer' | 'supplier' | 'admin';
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
};

export type WaterRequest = {
  id: string;
  user_id: string;
  quantity_bottles: number;
  requested_date: string;
  status: 'pending' | 'accepted' | 'rejected' | 'delivered';
  supplier_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type SupplierSettings = {
  id: string;
  supplier_id: string;
  default_daily_limit: number;
  created_at: string;
  updated_at: string;
};

export type DailyAvailability = {
  id: string;
  supplier_id: string;
  date: string;
  available: boolean;
  bottle_limit: number;
  created_at: string;
  updated_at: string;
};

export type DeliveryLog = {
  id: string;
  request_id: string;
  supplier_id: string;
  delivered_quantity_bottles: number;
  delivery_date: string;
  created_at: string;
};