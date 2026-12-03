import {
  LayoutDashboard,
  BarChart3,
  Users,
  ShieldCheck,
  Package,
  ShoppingCart,
  CreditCard,
  FileText,
  Bell,
  Settings,
  Layers,
  Lock,
  Download,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badgeKey?: 'notifications';
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const SIDEBAR_NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', path: '/', icon: LayoutDashboard },
      { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    ],
  },
  {
    title: 'Management',
    items: [
      { label: 'Users', path: '/users', icon: Users },
      { label: 'Roles & Permissions', path: '/roles', icon: ShieldCheck },
      { label: 'Products & Services', path: '/products', icon: Package },
      { label: 'Orders', path: '/orders', icon: ShoppingCart },
    ],
  },
  {
    title: 'Billing',
    items: [
      { label: 'Subscriptions', path: '/subscriptions', icon: CreditCard },
      { label: 'Invoices', path: '/invoices', icon: FileText },
    ],
  },
  {
    title: 'System',
    items: [
      {
        label: 'Notifications',
        path: '/notifications',
        icon: Bell,
        badgeKey: 'notifications',
      },
      { label: 'Settings', path: '/settings', icon: Settings },
      { label: 'UI Components', path: '/components', icon: Layers },
      { label: 'Auth Screens', path: '/auth/login', icon: Lock },
      { label: 'Download Kit', path: '/downloads', icon: Download },
    ],
  },
];

export const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard Overview',
  '/analytics': 'Analytics',
  '/users': 'User Management',
  '/roles': 'Roles & Permissions',
  '/products': 'Products & Services',
  '/orders': 'Orders & Transactions',
  '/subscriptions': 'Subscription Management',
  '/invoices': 'Invoice Management',
  '/notifications': 'Notifications',
  '/settings': 'Settings',
  '/components': 'UI Component Library',
  '/downloads': 'Download Kit & Demo Video',
  '/auth/login': 'Sign In',
  '/auth/register': 'Create Account',
  '/auth/forgot-password': 'Forgot Password',
  '/auth/reset-password': 'Reset Password',
  '/auth/verify-email': 'Verify Email',
};
