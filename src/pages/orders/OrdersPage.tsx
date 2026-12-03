import React, { useMemo, useState } from 'react';
import { Download, Eye } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useToast } from '../../contexts/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { Order, PaymentStatus } from '../../types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  DataTable,
  DataTableColumn,
  Modal,
  SearchInput,
  Select,
  Tabs,
} from '../../components/ui';
import { exportToCsv, formatCurrency, formatDate } from '../../utils/format';

export function OrdersPage() {
  const { orders, updateOrderStatus, settings } = useAppData();
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 180);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerCompany.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, debouncedSearch]);

  const statusBadge = (status: PaymentStatus) => {
    if (status === 'Completed') return <Badge variant="success">Completed</Badge>;
    if (status === 'Pending') return <Badge variant="warning">Pending</Badge>;
    if (status === 'Failed') return <Badge variant="danger">Failed</Badge>;
    return <Badge variant="neutral">Refunded</Badge>;
  };

  const handleExport = () => {
    exportToCsv(
      'nexapilot-orders.csv',
      filtered.map((o) => ({
        Order_Number: o.orderNumber,
        Company: o.customerCompany,
        Customer: o.customerName,
        Email: o.customerEmail,
        Date: o.date,
        Payment_Method: o.paymentMethod,
        Status: o.status,
        Amount: o.amount,
      }))
    );
    toast({
      title: 'Orders exported',
      description: `Exported ${filtered.length} transactions to CSV.`,
      variant: 'success',
    });
  };

  const columns: DataTableColumn<Order>[] = [
    {
      accessorKey: 'orderNumber',
      header: 'Order ID',
      cell: ({ row }) => (
        <span className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
          {row.original.orderNumber}
        </span>
      ),
    },
    {
      accessorKey: 'customerCompany',
      header: 'Customer',
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-slate-900 dark:text-slate-100">
            {row.original.customerCompany}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {row.original.customerName} · {row.original.customerEmail}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'paymentMethod',
      header: 'Payment Method',
      cell: ({ row }) => (
        <span className="text-xs text-slate-600 dark:text-slate-300">
          {row.original.paymentMethod}
        </span>
      ),
    },
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => (
        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {formatDate(row.original.date)}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => statusBadge(row.original.status),
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
          {formatCurrency(row.original.amount, settings.currency)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Eye className="h-3.5 w-3.5" />}
            onClick={() => setSelectedOrder(row.original)}
          >
            Details
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            Orders & Transactions
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track order fulfillment, payment settlement status, and customer line items.
          </p>
        </div>
        <Button
          variant="outline"
          leftIcon={<Download className="h-4 w-4" />}
          onClick={handleExport}
        >
          Export Transactions
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            tabs={[
              { id: 'All', label: 'All', count: orders.length },
              {
                id: 'Completed',
                label: 'Completed',
                count: orders.filter((o) => o.status === 'Completed').length,
              },
              {
                id: 'Pending',
                label: 'Pending',
                count: orders.filter((o) => o.status === 'Pending').length,
              },
              {
                id: 'Refunded',
                label: 'Refunded',
                count: orders.filter((o) => o.status === 'Refunded').length,
              },
              {
                id: 'Failed',
                label: 'Failed',
                count: orders.filter((o) => o.status === 'Failed').length,
              },
            ]}
            activeTab={statusFilter}
            onChange={(v) => setStatusFilter(v as 'All' | PaymentStatus)}
          />

          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search order ID, company, or email..."
            className="lg:w-72"
          />
        </CardContent>
      </Card>

      <DataTable
        data={filtered}
        columns={columns}
        pageSize={5}
        emptyTitle="No transactions found"
        emptyDescription="No orders match your current search or payment status filter."
      />

      {/* Order Details Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `Order ${selectedOrder.orderNumber}`
            : 'Order Details'
        }
        size="md"
        footer={
          <Button variant="outline" onClick={() => setSelectedOrder(null)}>
            Close
          </Button>
        }
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {selectedOrder.customerCompany}
                </p>
                <p className="text-xs text-slate-500">
                  {selectedOrder.customerName} · {selectedOrder.customerEmail}
                </p>
              </div>
              {statusBadge(selectedOrder.status)}
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-500">Transaction Date</span>
                <p className="mt-0.5 font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {formatDate(selectedOrder.date)}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Payment Method</span>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {selectedOrder.paymentMethod}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500">
                  <tr>
                    <th className="px-3.5 py-2.5">Item</th>
                    <th className="px-3.5 py-2.5 text-right">Qty</th>
                    <th className="px-3.5 py-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedOrder.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                        {item.productName}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono tabular-nums">
                        {formatCurrency(
                          item.quantity * item.unitPrice,
                          settings.currency
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold dark:border-slate-800 dark:bg-slate-900/60">
                <span>Total Settled</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(selectedOrder.amount, settings.currency)}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Select
                label="Update Demo Payment Status"
                value={selectedOrder.status}
                onChange={(e) => {
                  const nextStatus = e.target.value as PaymentStatus;
                  updateOrderStatus(selectedOrder.id, nextStatus);
                  setSelectedOrder({ ...selectedOrder, status: nextStatus });
                  toast({
                    title: 'Order status updated',
                    description: `${selectedOrder.orderNumber} set to ${nextStatus}.`,
                    variant: 'success',
                  });
                }}
                options={[
                  { label: 'Completed', value: 'Completed' },
                  { label: 'Pending', value: 'Pending' },
                  { label: 'Refunded', value: 'Refunded' },
                  { label: 'Failed', value: 'Failed' },
                ]}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
