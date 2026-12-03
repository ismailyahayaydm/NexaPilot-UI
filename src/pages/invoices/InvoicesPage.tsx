import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Download,
  Eye,
  Pencil,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useToast } from '../../contexts/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { Invoice, InvoiceStatus } from '../../types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  SearchInput,
  Select,
  Tabs,
  Textarea,
} from '../../components/ui';
import { exportToCsv, formatCurrency, formatDate } from '../../utils/format';

const invoiceSchema = z.object({
  invoiceNumber: z.string().min(3, 'Invoice number is required'),
  customerName: z.string().min(2, 'Customer name is required'),
  customerEmail: z.string().email('Valid email required'),
  customerCompany: z.string().min(2, 'Company is required'),
  customerAddress: z.string().min(5, 'Billing address is required'),
  issueDate: z.string().min(4),
  dueDate: z.string().min(4),
  status: z.enum(['Paid', 'Pending', 'Overdue']),
  taxRate: z.coerce.number().min(0).max(50),
  notes: z.string(),
  items: z
    .array(
      z.object({
        id: z.string(),
        description: z.string().min(2, 'Item description required'),
        quantity: z.coerce.number().min(1, 'Min qty 1'),
        unitPrice: z.coerce.number().min(1, 'Min price 1'),
      })
    )
    .min(1, 'Add at least one line item'),
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

const calcInvoiceTotals = (inv: Invoice) => {
  const subtotal = inv.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const tax = subtotal * (inv.taxRate / 100);
  return { subtotal, tax, total: subtotal + tax };
};

export function InvoicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { invoices, addInvoice, updateInvoice, deleteInvoice, settings } =
    useAppData();
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceStatus>('All');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 180);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Invoice | null>(null);
  const [viewing, setViewing] = useState<Invoice | null>(null);
  const [deleting, setDeleting] = useState<Invoice | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema) as never,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openCreate();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreate = () => {
    setEditing(null);
    const today = new Date().toISOString().slice(0, 10);
    const due = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    reset({
      invoiceNumber: `INV-2026-0${Math.floor(420 + Math.random() * 500)}`,
      customerName: '',
      customerEmail: '',
      customerCompany: '',
      customerAddress: '',
      issueDate: today,
      dueDate: due,
      status: 'Pending',
      taxRate: 8,
      notes: 'Net-30 corporate terms. Thank you for your business.',
      items: [
        {
          id: `li-${Date.now()}`,
          description: 'Growth Plan — Annual Subscription',
          quantity: 1,
          unitPrice: 1428,
        },
      ],
    });
    setFormOpen(true);
  };

  const openEdit = (inv: Invoice) => {
    setEditing(inv);
    reset(inv);
    setFormOpen(true);
  };

  const onSubmit = (values: InvoiceFormValues) => {
    if (editing) {
      updateInvoice(editing.id, values);
      toast({
        title: 'Invoice updated',
        description: `${values.invoiceNumber} changes saved.`,
        variant: 'success',
      });
    } else {
      addInvoice(values);
      toast({
        title: 'Invoice created',
        description: `${values.invoiceNumber} added to ledger.`,
        variant: 'success',
      });
    }
    setFormOpen(false);
  };

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerCompany.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q)
      );
    });
  }, [invoices, statusFilter, debouncedSearch]);

  const statusBadge = (status: InvoiceStatus) => {
    if (status === 'Paid') return <Badge variant="success">Paid</Badge>;
    if (status === 'Pending') return <Badge variant="warning">Pending</Badge>;
    return <Badge variant="danger">Overdue</Badge>;
  };

  const handleExportAll = () => {
    exportToCsv(
      'nexapilot-invoices.csv',
      filtered.map((inv) => {
        const { total } = calcInvoiceTotals(inv);
        return {
          Invoice_Number: inv.invoiceNumber,
          Company: inv.customerCompany,
          Customer: inv.customerName,
          Issue_Date: inv.issueDate,
          Due_Date: inv.dueDate,
          Status: inv.status,
          Total: total.toFixed(2),
        };
      })
    );
    toast({
      title: 'Invoices exported',
      description: `Exported ${filtered.length} invoices to CSV.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between no-print">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            Invoice Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create itemized invoices, track settlement status, and print client-ready statements.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExportAll}
          >
            Export CSV
          </Button>
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Create Invoice
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="no-print">
        <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            tabs={[
              { id: 'All', label: 'All', count: invoices.length },
              {
                id: 'Paid',
                label: 'Paid',
                count: invoices.filter((i) => i.status === 'Paid').length,
              },
              {
                id: 'Pending',
                label: 'Pending',
                count: invoices.filter((i) => i.status === 'Pending').length,
              },
              {
                id: 'Overdue',
                label: 'Overdue',
                count: invoices.filter((i) => i.status === 'Overdue').length,
              },
            ]}
            activeTab={statusFilter}
            onChange={(v) => setStatusFilter(v as 'All' | InvoiceStatus)}
          />

          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search invoice # or company..."
            className="lg:w-72"
          />
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          title="No invoices found"
          description="Create a new invoice or clear your current filters."
          action={
            <Button size="sm" onClick={openCreate}>
              Create First Invoice
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden no-print">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
                  <th className="px-5 py-3">Invoice #</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Issue Date</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((inv) => {
                  const { total } = calcInvoiceTotals(inv);
                  return (
                    <tr
                      key={inv.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3 font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                          {inv.customerCompany}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {inv.customerName}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums text-slate-500">
                        {formatDate(inv.issueDate)}
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums text-slate-500">
                        {formatDate(inv.dueDate)}
                      </td>
                      <td className="px-4 py-3">{statusBadge(inv.status)}</td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatCurrency(total, settings.currency)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewing(inv)}
                            aria-label={`View ${inv.invoiceNumber}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(inv)}
                            aria-label={`Edit ${inv.invoiceNumber}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(inv)}
                            aria-label={`Delete ${inv.invoiceNumber}`}
                            className="rounded-md p-1.5 text-slate-500 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Printable Invoice View Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Invoice ${viewing.invoiceNumber}` : 'Invoice'}
        size="lg"
        footer={
          viewing && (
            <div className="flex w-full items-center justify-between no-print">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Printer className="h-3.5 w-3.5" />}
                  onClick={() => window.print()}
                >
                  Print / Save PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => {
                    const { subtotal, tax, total } = calcInvoiceTotals(viewing);
                    exportToCsv(`${viewing.invoiceNumber}.csv`, [
                      {
                        Invoice: viewing.invoiceNumber,
                        Client: viewing.customerCompany,
                        Issue_Date: viewing.issueDate,
                        Due_Date: viewing.dueDate,
                        Subtotal: subtotal.toFixed(2),
                        Tax: tax.toFixed(2),
                        Total: total.toFixed(2),
                        Status: viewing.status,
                      },
                    ]);
                    toast({
                      title: 'Invoice CSV downloaded',
                      variant: 'success',
                    });
                  }}
                >
                  Download CSV
                </Button>
              </div>
              <Button onClick={() => setViewing(null)}>Close</Button>
            </div>
          )
        }
      >
        {viewing && (
          <div className="space-y-6 rounded-lg border border-slate-200 bg-white p-6 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-200 pb-5 dark:border-slate-800">
              <div>
                <h3 className="font-display text-lg font-bold">
                  {settings.companyName}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {settings.address}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tax ID: {settings.taxId} · {settings.companyEmail}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="font-mono text-base font-bold">
                  {viewing.invoiceNumber}
                </p>
                <div className="mt-1">{statusBadge(viewing.status)}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div>
                <p className="font-semibold text-slate-500 dark:text-slate-400">
                  Bill To
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {viewing.customerCompany}
                </p>
                <p>{viewing.customerName}</p>
                <p className="text-slate-500 dark:text-slate-400">
                  {viewing.customerEmail}
                </p>
                <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                  {viewing.customerAddress}
                </p>
              </div>
              <div className="sm:text-right space-y-1">
                <p>
                  <span className="text-slate-500">Issue Date: </span>
                  <span className="font-medium tabular-nums">
                    {formatDate(viewing.issueDate)}
                  </span>
                </p>
                <p>
                  <span className="text-slate-500">Due Date: </span>
                  <span className="font-medium tabular-nums">
                    {formatDate(viewing.dueDate)}
                  </span>
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5 text-right">Qty</th>
                    <th className="px-4 py-2.5 text-right">Unit Price</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {viewing.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2.5 font-medium">
                        {item.description}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {formatCurrency(item.unitPrice, settings.currency)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {formatCurrency(
                          item.quantity * item.unitPrice,
                          settings.currency
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(() => {
              const { subtotal, tax, total } = calcInvoiceTotals(viewing);
              return (
                <div className="flex flex-col items-end space-y-1.5 text-xs">
                  <div className="flex w-56 justify-between">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(subtotal, settings.currency)}
                    </span>
                  </div>
                  <div className="flex w-56 justify-between">
                    <span className="text-slate-500">
                      Tax ({viewing.taxRate}%)
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(tax, settings.currency)}
                    </span>
                  </div>
                  <div className="flex w-56 justify-between border-t border-slate-200 pt-2 text-sm font-bold dark:border-slate-700">
                    <span>Total Due</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(total, settings.currency)}
                    </span>
                  </div>
                </div>
              );
            })()}

            {viewing.notes && (
              <div className="border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Notes:{' '}
                </span>
                {viewing.notes}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Create / Edit Invoice Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit ${editing.invoiceNumber}` : 'Create Invoice'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="invoice-form">
              {editing ? 'Save Invoice' : 'Create Invoice'}
            </Button>
          </>
        }
      >
        <form
          id="invoice-form"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Invoice Number"
              error={errors.invoiceNumber?.message}
              {...register('invoiceNumber')}
            />
            <Select
              label="Status"
              options={[
                { label: 'Paid', value: 'Paid' },
                { label: 'Pending', value: 'Pending' },
                { label: 'Overdue', value: 'Overdue' },
              ]}
              {...register('status')}
            />
            <Input
              label="Tax Rate (%)"
              type="number"
              error={errors.taxRate?.message}
              {...register('taxRate')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Client Company"
              error={errors.customerCompany?.message}
              {...register('customerCompany')}
            />
            <Input
              label="Contact Name"
              error={errors.customerName?.message}
              {...register('customerName')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Contact Email"
              type="email"
              error={errors.customerEmail?.message}
              {...register('customerEmail')}
            />
            <Input
              label="Issue Date"
              type="date"
              error={errors.issueDate?.message}
              {...register('issueDate')}
            />
            <Input
              label="Due Date"
              type="date"
              error={errors.dueDate?.message}
              {...register('dueDate')}
            />
          </div>

          <Input
            label="Billing Address"
            error={errors.customerAddress?.message}
            {...register('customerAddress')}
          />

          <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Line Items
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() =>
                  append({
                    id: `li-${Date.now()}`,
                    description: '',
                    quantity: 1,
                    unitPrice: 100,
                  })
                }
              >
                Add Item
              </Button>
            </div>

            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-12 gap-2 items-start"
              >
                <div className="col-span-6">
                  <Input
                    placeholder="Service or product description"
                    error={errors.items?.[index]?.description?.message}
                    {...register(`items.${index}.description`)}
                  />
                </div>
                <div className="col-span-2">
                  <Input
                    type="number"
                    placeholder="Qty"
                    error={errors.items?.[index]?.quantity?.message}
                    {...register(`items.${index}.quantity`)}
                  />
                </div>
                <div className="col-span-3">
                  <Input
                    type="number"
                    placeholder="Price"
                    error={errors.items?.[index]?.unitPrice?.message}
                    {...register(`items.${index}.unitPrice`)}
                  />
                </div>
                <div className="col-span-1 flex justify-end pt-1">
                  <button
                    type="button"
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}
                    aria-label="Remove line item"
                    className="rounded p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Textarea label="Notes" rows={2} {...register('notes')} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete Invoice"
        description={
          deleting
            ? `Delete invoice ${deleting.invoiceNumber} for ${deleting.customerCompany}?`
            : ''
        }
        confirmLabel="Delete Invoice"
        onConfirm={() => {
          if (deleting) {
            deleteInvoice(deleting.id);
            toast({
              title: 'Invoice deleted',
              description: `${deleting.invoiceNumber} removed.`,
              variant: 'info',
            });
          }
        }}
      />
    </div>
  );
}
