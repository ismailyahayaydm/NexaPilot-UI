import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Eye,
  LayoutGrid,
  List,
  Package,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useToast } from '../../contexts/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { Product, ProductStatus } from '../../types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  ProgressBar,
  SearchInput,
  Select,
  Tabs,
  Textarea,
} from '../../components/ui';
import { formatCurrency, formatDate, formatNumber } from '../../utils/format';

const productSchema = z.object({
  sku: z.string().min(3, 'SKU is required'),
  name: z.string().min(2, 'Product name is required'),
  category: z.enum([
    'SaaS Modules',
    'Enterprise Hardware',
    'Consulting & Support',
    'API Add-ons',
  ]),
  price: z.coerce.number().min(1, 'Price must be positive'),
  billingCycle: z.enum(['One-time', 'Monthly', 'Annual']),
  stock: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
    z.number().min(0, 'Stock cannot be negative').nullable()
  ),
  status: z.enum(['In Stock', 'Low Stock', 'Out of Stock', 'Digital']),
  description: z.string().min(10, 'Enter at least 10 characters'),
});

type ProductFormValues = z.infer<typeof productSchema>;

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, addProduct, updateProduct, deleteProduct, settings } =
    useAppData();
  const { toast } = useToast();

  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 180);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [viewing, setViewing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema) as never,
  });

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openCreate();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreate = () => {
    setEditing(null);
    reset({
      sku: `NP-${Math.floor(1000 + Math.random() * 8999)}`,
      name: '',
      category: 'SaaS Modules',
      price: 199,
      billingCycle: 'Monthly',
      stock: null,
      status: 'Digital',
      description: '',
    });
    setFormOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    reset({
      sku: p.sku,
      name: p.name,
      category: p.category,
      price: p.price,
      billingCycle: p.billingCycle,
      stock: p.stock,
      status: p.status,
      description: p.description,
    });
    setFormOpen(true);
  };

  const onSubmit = (values: ProductFormValues) => {
    const normalizedStock =
      values.status === 'Digital' ? null : Number(values.stock ?? 0);
    if (editing) {
      updateProduct(editing.id, { ...values, stock: normalizedStock });
      toast({
        title: 'Product updated',
        description: `${values.name} catalog entry updated.`,
        variant: 'success',
      });
    } else {
      addProduct({ ...values, stock: normalizedStock });
      toast({
        title: 'Product created',
        description: `${values.name} added to catalog.`,
        variant: 'success',
      });
    }
    setFormOpen(false);
  };

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [products, category, debouncedSearch]);

  const statusBadge = (status: ProductStatus) => {
    if (status === 'In Stock') return <Badge variant="success">In Stock</Badge>;
    if (status === 'Digital') return <Badge variant="info">Digital</Badge>;
    if (status === 'Low Stock') return <Badge variant="warning">Low Stock</Badge>;
    return <Badge variant="danger">Out of Stock</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            Products & Services
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage SaaS add-ons, enterprise hardware appliances, and professional services.
          </p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Add Product
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            tabs={[
              { id: 'All', label: 'All', count: products.length },
              { id: 'SaaS Modules', label: 'SaaS Modules' },
              { id: 'Enterprise Hardware', label: 'Hardware' },
              { id: 'API Add-ons', label: 'API Add-ons' },
              { id: 'Consulting & Support', label: 'Consulting' },
            ]}
            activeTab={category}
            onChange={setCategory}
          />

          <div className="flex items-center gap-2">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search SKU or product name..."
              className="sm:w-64"
            />
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700 shrink-0">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode('grid')}
                className={`rounded-md p-1.5 cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                    : 'text-slate-400'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Table view"
                onClick={() => setViewMode('table')}
                className={`rounded-md p-1.5 cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                    : 'text-slate-400'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          title="No products matched"
          description="Try clearing your search or category filter."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCategory('All');
                setSearch('');
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product) => (
            <Card key={product.id} className="flex flex-col overflow-hidden">
              {product.image ? (
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <Package className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {product.sku}
                  </span>
                </div>
              )}

              <CardContent className="flex-1 flex flex-col justify-between gap-4 p-5">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {product.category} · {product.billingCycle}
                      </p>
                      <h3 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                        {product.name}
                      </h3>
                    </div>
                    {statusBadge(product.status)}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  {product.stock !== null && (
                    <ProgressBar
                      label={`Inventory: ${product.stock} units`}
                      value={Math.min(product.stock, 50)}
                      max={50}
                      tone={
                        product.stock === 0
                          ? 'danger'
                          : product.stock < 10
                          ? 'warning'
                          : 'success'
                      }
                    />
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-display text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatCurrency(product.price, settings.currency)}
                      </span>
                      <span className="ml-1 text-xs text-slate-400">
                        {product.billingCycle === 'Monthly'
                          ? '/mo'
                          : product.billingCycle === 'Annual'
                          ? '/yr'
                          : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewing(product)}
                        aria-label={`View ${product.name}`}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        aria-label={`Edit ${product.name}`}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(product)}
                        aria-label={`Delete ${product.name}`}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {p.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {p.sku}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {p.category}
                    </td>
                    <td className="px-4 py-3">{statusBadge(p.status)}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                      {p.stock === null ? 'Unlimited' : p.stock}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                      {formatCurrency(p.price, settings.currency)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(p)}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(p)}
                          className="rounded p-1.5 text-slate-500 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Product' : 'Add Product or Service'}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="product-form">
              {editing ? 'Save Product' : 'Create Product'}
            </Button>
          </>
        }
      >
        <form
          id="product-form"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Product Name"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="SKU"
              error={errors.sku?.message}
              {...register('sku')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Category"
              options={[
                { label: 'SaaS Modules', value: 'SaaS Modules' },
                { label: 'Enterprise Hardware', value: 'Enterprise Hardware' },
                { label: 'API Add-ons', value: 'API Add-ons' },
                { label: 'Consulting & Support', value: 'Consulting & Support' },
              ]}
              {...register('category')}
            />
            <Select
              label="Inventory Status"
              options={[
                { label: 'Digital (Unlimited)', value: 'Digital' },
                { label: 'In Stock', value: 'In Stock' },
                { label: 'Low Stock', value: 'Low Stock' },
                { label: 'Out of Stock', value: 'Out of Stock' },
              ]}
              {...register('status')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Price ($)"
              type="number"
              error={errors.price?.message}
              {...register('price')}
            />
            <Select
              label="Billing Cycle"
              options={[
                { label: 'One-time', value: 'One-time' },
                { label: 'Monthly', value: 'Monthly' },
                { label: 'Annual', value: 'Annual' },
              ]}
              {...register('billingCycle')}
            />
            <Input
              label="Stock Units"
              type="number"
              placeholder="Optional"
              {...register('stock')}
            />
          </div>

          <Textarea
            label="Description"
            rows={3}
            error={errors.description?.message}
            {...register('description')}
          />
        </form>
      </Modal>

      {/* Details Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name || 'Product Details'}
        size="md"
        footer={
          viewing && (
            <>
              <Button variant="outline" onClick={() => setViewing(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  const target = viewing;
                  setViewing(null);
                  openEdit(target);
                }}
              >
                Edit Product
              </Button>
            </>
          )
        }
      >
        {viewing && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-slate-500">
                SKU: {viewing.sku}
              </span>
              {statusBadge(viewing.status)}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {viewing.description}
            </p>
            <dl className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
              <div>
                <dt className="text-xs text-slate-500">Unit Price</dt>
                <dd className="font-mono font-semibold tabular-nums">
                  {formatCurrency(viewing.price, settings.currency)} ({viewing.billingCycle})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Units Sold</dt>
                <dd className="font-mono tabular-nums">
                  {formatNumber(viewing.salesCount)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Lifetime Revenue</dt>
                <dd className="font-mono font-semibold tabular-nums">
                  {formatCurrency(viewing.revenue, settings.currency)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Last Updated</dt>
                <dd className="tabular-nums">{formatDate(viewing.updatedAt)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete Product"
        description={
          deleting
            ? `Remove ${deleting.name} (${deleting.sku}) from the product catalog?`
            : ''
        }
        confirmLabel="Delete Product"
        onConfirm={() => {
          if (deleting) {
            deleteProduct(deleting.id);
            toast({
              title: 'Product deleted',
              description: `${deleting.name} was removed from catalog.`,
              variant: 'info',
            });
          }
        }}
      />
    </div>
  );
}
