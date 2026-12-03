import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Users,
  Package,
  FileText,
  ShoppingCart,
  ArrowRight,
  X,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { SIDEBAR_NAV_GROUPS } from '../../config/navigation';
import { formatCurrency } from '../../utils/format';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { users, products, orders, invoices, settings } = useAppData();

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const allPages = SIDEBAR_NAV_GROUPS.flatMap((g) => g.items);

    if (!q) {
      return {
        pages: allPages.slice(0, 6),
        users: users.slice(0, 3),
        products: products.slice(0, 2),
        orders: [],
        invoices: [],
      };
    }

    return {
      pages: allPages.filter((p) => p.label.toLowerCase().includes(q)),
      users: users
        .filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.role.toLowerCase().includes(q)
        )
        .slice(0, 4),
      products: products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q)
        )
        .slice(0, 4),
      orders: orders
        .filter(
          (o) =>
            o.orderNumber.toLowerCase().includes(q) ||
            o.customerCompany.toLowerCase().includes(q)
        )
        .slice(0, 4),
      invoices: invoices
        .filter(
          (inv) =>
            inv.invoiceNumber.toLowerCase().includes(q) ||
            inv.customerCompany.toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [query, users, products, orders, invoices]);

  if (!open) return null;

  const go = (path: string) => {
    navigate(path);
    onClose();
  };

  const hasAny =
    results.pages.length > 0 ||
    results.users.length > 0 ||
    results.products.length > 0 ||
    results.orders.length > 0 ||
    results.invoices.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global workspace search"
    >
      <div
        className="w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, users, products, orders, or invoices..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {!hasAny && (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching results for &ldquo;{query}&rdquo;.
            </p>
          )}

          {results.pages.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-xs font-medium text-slate-400">
                Pages
              </p>
              <div className="space-y-0.5">
                {results.pages.map((page) => {
                  const Icon = page.icon;
                  return (
                    <button
                      key={page.path}
                      type="button"
                      onClick={() => go(page.path)}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-slate-400" />
                        <span>{page.label}</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {results.users.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-xs font-medium text-slate-400">
                Users
              </p>
              <div className="space-y-0.5">
                {results.users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => go('/users')}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Users className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="truncate font-medium">{u.name}</span>
                      <span className="text-xs text-slate-400 truncate">
                        {u.email}
                      </span>
                    </span>
                    <span className="text-xs text-slate-500 shrink-0">
                      {u.role}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.products.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-xs font-medium text-slate-400">
                Products & Services
              </p>
              <div className="space-y-0.5">
                {results.products.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => go('/products')}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Package className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      {formatCurrency(p.price, settings.currency)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.orders.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-xs font-medium text-slate-400">
                Orders
              </p>
              <div className="space-y-0.5">
                {results.orders.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => go('/orders')}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <ShoppingCart className="h-4 w-4 text-slate-400" />
                      <span className="font-mono text-xs">{o.orderNumber}</span>
                      <span>{o.customerCompany}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      {formatCurrency(o.amount, settings.currency)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.invoices.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-xs font-medium text-slate-400">
                Invoices
              </p>
              <div className="space-y-0.5">
                {results.invoices.map((inv) => (
                  <button
                    key={inv.id}
                    type="button"
                    onClick={() => go('/invoices')}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-slate-400" />
                      <span className="font-mono text-xs">
                        {inv.invoiceNumber}
                      </span>
                      <span>{inv.customerCompany}</span>
                    </span>
                    <span className="text-xs text-slate-500">{inv.status}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
