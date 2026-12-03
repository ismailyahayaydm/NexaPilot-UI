export type UserStatus = 'Active' | 'Inactive' | 'Pending';

export type UserRoleName = 'Administrator' | 'Manager' | 'Editor' | 'Customer' | string;

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRoleName;
  status: UserStatus;
  department: string;
  location: string;
  phone: string;
  avatar?: string;
  joinedAt: string;
  lastActive: string;
  monthlySpend: number;
}

export type PermissionModule =
  | 'dashboard'
  | 'users'
  | 'roles'
  | 'analytics'
  | 'subscriptions'
  | 'products'
  | 'orders'
  | 'invoices'
  | 'settings';

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete';

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  userCount: number;
  isSystem?: boolean;
  permissions: Record<PermissionModule, Record<PermissionAction, boolean>>;
}

export type ProductStatus = 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Digital';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: 'SaaS Modules' | 'Enterprise Hardware' | 'Consulting & Support' | 'API Add-ons';
  price: number;
  billingCycle: 'One-time' | 'Monthly' | 'Annual';
  stock: number | null;
  status: ProductStatus;
  salesCount: number;
  revenue: number;
  description: string;
  image?: string;
  updatedAt: string;
}

export type PaymentStatus = 'Completed' | 'Pending' | 'Refunded' | 'Failed';

export interface OrderItem {
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerCompany: string;
  amount: number;
  paymentMethod: 'Visa •••• 4242' | 'Mastercard •••• 8819' | 'ACH Wire' | 'Invoice Net-30';
  status: PaymentStatus;
  date: string;
  items: OrderItem[];
}

export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  customerCompany: string;
  customerAddress: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  taxRate: number;
  notes: string;
  items: InvoiceLineItem[];
}

export type SubscriptionStatus = 'Active' | 'Trial' | 'Cancelled';

export interface SubscriptionPlan {
  id: string;
  name: string;
  audience: string;
  monthlyPrice: number;
  annualPrice: number;
  seatsLimit: string;
  apiQuota: string;
  storageLimit: string;
  supportSla: string;
  activeSubscribers: number;
}

export interface SubscriptionRecord {
  id: string;
  customerName: string;
  customerEmail: string;
  company: string;
  planName: string;
  billingCycle: 'Monthly' | 'Annual';
  mrr: number;
  status: SubscriptionStatus;
  startedAt: string;
  renewsAt: string;
  seatsUsed: number;
}

export interface BillingHistoryItem {
  id: string;
  date: string;
  company: string;
  plan: string;
  amount: number;
  status: 'Paid' | 'Failed' | 'Refunded';
  reference: string;
}

export type NotificationCategory = 'Billing' | 'Users' | 'Security' | 'System';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  timestamp: string;
  read: boolean;
  actionHref?: string;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  category: 'user' | 'invoice' | 'subscription' | 'product';
}

export interface NotificationPreferences {
  emailInvoices: boolean;
  emailSecurity: boolean;
  inAppMentions: boolean;
  weeklyDigest: boolean;
  marketingUpdates: boolean;
}

export interface WorkspaceSettings {
  companyName: string;
  companyEmail: string;
  companyWebsite: string;
  taxId: string;
  address: string;
  currency: 'USD' | 'EUR' | 'GBP';
  timezone: string;
  adminName: string;
  adminEmail: string;
  adminTitle: string;
  adminBio: string;
  adminAvatar: string;
  adminCover: string;
  twoFactorEnabled: boolean;
  notificationPrefs: NotificationPreferences;
}
