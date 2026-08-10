export type MovementType = 'INITIAL' | 'PURCHASE' | 'SALE' | 'ADJUSTMENT' | 'RETURN' | 'TRANSFER';

export type OrderStatus = 'DRAFT' | 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';

export type ServiceType = 'DINE_IN' | 'DELIVERY' | 'TAKEAWAY';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category_id: string;
  price: number;
  cost: number;
  stock: number;
  min_stock: number;
  image_path: string;
  active: boolean;
  created_at: string;
  updated_at: string;
  // UI helper fields
  variants?: Array<{ name: string; priceMultiplier: number }>;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  image_path: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InventoryMovement {
  id: string;
  product_id: string;
  movement_type: MovementType;
  quantity: number;
  previous_stock: number;
  new_stock: number;
  reference: string;
  device_id: string;
  created_at: string;
  product_name?: string;
  product_sku?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product_name?: string;
  selected_variant?: string;
}

export interface Order {
  id: string;
  customer_id?: string | null;
  customer_name?: string;
  customer_phone?: string;
  status: OrderStatus;
  service_type?: ServiceType;
  table_number?: string;
  delivery_address?: string;
  subtotal: number;
  discount: number;
  total: number;
  notes: string;
  device_id: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface SyncMetadata {
  id: string;
  device_id: string;
  last_sync: string | null;
  last_export: string | null;
  last_import: string | null;
  version: string;
}

export interface ImportReport {
  total_processed: number;
  new_records: number;
  updated_records: number;
  duplicates: number;
  errors_count: number;
  error_logs: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: string;
  unitPrice: number;
  notes?: string;
}

export type ViewTab = 'catalog' | 'orders' | 'admin' | 'downloads';
export type AdminSubTab = 'products' | 'categories' | 'inventory' | 'orders' | 'customers' | 'csv' | 'sync';
