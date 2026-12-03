import React, { createContext, useContext } from 'react';
import { DATA_STORAGE_KEY } from '../config/theme';
import {
  DEMO_ACTIVITIES,
  DEMO_BILLING_HISTORY,
  DEMO_INVOICES,
  DEMO_NOTIFICATIONS,
  DEMO_ORDERS,
  DEMO_PRODUCTS,
  DEMO_ROLES,
  DEMO_SETTINGS,
  DEMO_SUBSCRIPTIONS,
  DEMO_USERS,
} from '../data/demoData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  ActivityItem,
  AppNotification,
  BillingHistoryItem,
  Invoice,
  Order,
  PaymentStatus,
  PermissionAction,
  PermissionModule,
  Product,
  RoleDefinition,
  SubscriptionRecord,
  SubscriptionStatus,
  User,
  WorkspaceSettings,
} from '../types';

interface AppDemoState {
  users: User[];
  roles: RoleDefinition[];
  products: Product[];
  orders: Order[];
  invoices: Invoice[];
  subscriptions: SubscriptionRecord[];
  billingHistory: BillingHistoryItem[];
  notifications: AppNotification[];
  activities: ActivityItem[];
  settings: WorkspaceSettings;
}

const INITIAL_STATE: AppDemoState = {
  users: DEMO_USERS,
  roles: DEMO_ROLES,
  products: DEMO_PRODUCTS,
  orders: DEMO_ORDERS,
  invoices: DEMO_INVOICES,
  subscriptions: DEMO_SUBSCRIPTIONS,
  billingHistory: DEMO_BILLING_HISTORY,
  notifications: DEMO_NOTIFICATIONS,
  activities: DEMO_ACTIVITIES,
  settings: DEMO_SETTINGS,
};

interface AppDataContextValue extends AppDemoState {
  addUser: (user: Omit<User, 'id' | 'joinedAt' | 'lastActive'>) => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  deleteUser: (id: string) => void;

  addRole: (role: Omit<RoleDefinition, 'id' | 'userCount'>) => void;
  updateRole: (id: string, patch: Partial<RoleDefinition>) => void;
  toggleRolePermission: (
    roleId: string,
    module: PermissionModule,
    action: PermissionAction
  ) => void;

  addProduct: (product: Omit<Product, 'id' | 'salesCount' | 'revenue' | 'updatedAt'>) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  updateOrderStatus: (id: string, status: PaymentStatus) => void;

  addInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  updateInvoice: (id: string, patch: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;

  updateSubscriptionStatus: (id: string, status: SubscriptionStatus) => void;

  markNotificationRead: (id: string, read?: boolean) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;

  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
  resetDemoData: () => void;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [rawState, setState] = useLocalStorage<AppDemoState>(
    DATA_STORAGE_KEY,
    INITIAL_STATE
  );

  const state: AppDemoState = {
    ...INITIAL_STATE,
    ...rawState,
    settings: {
      ...DEMO_SETTINGS,
      ...(rawState.settings || {}),
      notificationPrefs: {
        ...DEMO_SETTINGS.notificationPrefs,
        ...(rawState.settings?.notificationPrefs || {}),
      },
    },
  };

  const pushActivity = (
    prev: AppDemoState,
    action: string,
    target: string,
    category: ActivityItem['category']
  ): ActivityItem[] => [
    {
      id: `act-${Date.now()}`,
      actor: prev.settings.adminName,
      action,
      target,
      timestamp: 'Just now',
      category,
    },
    ...prev.activities.slice(0, 14),
  ];

  const addUser = (user: Omit<User, 'id' | 'joinedAt' | 'lastActive'>) => {
    const today = new Date().toISOString().slice(0, 10);
    const newUser: User = {
      ...user,
      id: `usr-${Date.now()}`,
      joinedAt: today,
      lastActive: today,
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      activities: pushActivity(prev, 'added user', newUser.name, 'user'),
    }));
  };

  const updateUser = (id: string, patch: Partial<User>) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    }));
  };

  const deleteUser = (id: string) => {
    setState((prev) => {
      const target = prev.users.find((u) => u.id === id);
      return {
        ...prev,
        users: prev.users.filter((u) => u.id !== id),
        activities: target
          ? pushActivity(prev, 'removed user', target.name, 'user')
          : prev.activities,
      };
    });
  };

  const addRole = (role: Omit<RoleDefinition, 'id' | 'userCount'>) => {
    const newRole: RoleDefinition = {
      ...role,
      id: `role-${Date.now()}`,
      userCount: 0,
    };
    setState((prev) => ({
      ...prev,
      roles: [...prev.roles, newRole],
      activities: pushActivity(prev, 'created role', newRole.name, 'user'),
    }));
  };

  const updateRole = (id: string, patch: Partial<RoleDefinition>) => {
    setState((prev) => ({
      ...prev,
      roles: prev.roles.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const toggleRolePermission = (
    roleId: string,
    module: PermissionModule,
    action: PermissionAction
  ) => {
    setState((prev) => ({
      ...prev,
      roles: prev.roles.map((role) => {
        if (role.id !== roleId) return role;
        return {
          ...role,
          permissions: {
            ...role.permissions,
            [module]: {
              ...role.permissions[module],
              [action]: !role.permissions[module][action],
            },
          },
        };
      }),
    }));
  };

  const addProduct = (
    product: Omit<Product, 'id' | 'salesCount' | 'revenue' | 'updatedAt'>
  ) => {
    const newProduct: Product = {
      ...product,
      id: `prd-${Date.now()}`,
      salesCount: 0,
      revenue: 0,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
      activities: pushActivity(prev, 'created product', newProduct.name, 'product'),
    }));
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id
          ? { ...p, ...patch, updatedAt: new Date().toISOString().slice(0, 10) }
          : p
      ),
    }));
  };

  const deleteProduct = (id: string) => {
    setState((prev) => {
      const target = prev.products.find((p) => p.id === id);
      return {
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        activities: target
          ? pushActivity(prev, 'archived product', target.name, 'product')
          : prev.activities,
      };
    });
  };

  const updateOrderStatus = (id: string, status: PaymentStatus) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === id);
      return {
        ...prev,
        orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        activities: target
          ? pushActivity(
              prev,
              `marked order ${target.orderNumber} as`,
              status,
              'invoice'
            )
          : prev.activities,
      };
    });
  };

  const addInvoice = (invoice: Omit<Invoice, 'id'>) => {
    const newInvoice: Invoice = {
      ...invoice,
      id: `inv-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      invoices: [newInvoice, ...prev.invoices],
      activities: pushActivity(
        prev,
        'created invoice',
        `${newInvoice.invoiceNumber} (${newInvoice.customerCompany})`,
        'invoice'
      ),
    }));
  };

  const updateInvoice = (id: string, patch: Partial<Invoice>) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) =>
        inv.id === id ? { ...inv, ...patch } : inv
      ),
    }));
  };

  const deleteInvoice = (id: string) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.filter((inv) => inv.id !== id),
    }));
  };

  const updateSubscriptionStatus = (id: string, status: SubscriptionStatus) => {
    setState((prev) => {
      const target = prev.subscriptions.find((s) => s.id === id);
      return {
        ...prev,
        subscriptions: prev.subscriptions.map((s) =>
          s.id === id ? { ...s, status } : s
        ),
        activities: target
          ? pushActivity(
              prev,
              `updated ${target.company} subscription to`,
              status,
              'subscription'
            )
          : prev.activities,
      };
    });
  };

  const markNotificationRead = (id: string, read = true) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const deleteNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  };

  const updateSettings = (patch: Partial<WorkspaceSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const resetDemoData = () => {
    setState(INITIAL_STATE);
  };

  return (
    <AppDataContext.Provider
      value={{
        ...state,
        addUser,
        updateUser,
        deleteUser,
        addRole,
        updateRole,
        toggleRolePermission,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        updateSubscriptionStatus,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
