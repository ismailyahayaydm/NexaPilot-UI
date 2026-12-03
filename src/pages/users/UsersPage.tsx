import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useToast } from '../../contexts/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { User, UserStatus } from '../../types';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  DataTable,
  DataTableColumn,
  Input,
  Modal,
  SearchInput,
  Select,
  Tabs,
} from '../../components/ui';
import { formatCurrency, formatDate } from '../../utils/format';

const userSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email address'),
  role: z.string().min(1, 'Select a role'),
  status: z.enum(['Active', 'Inactive', 'Pending']),
  department: z.string().min(2, 'Department is required'),
  location: z.string().min(2, 'Location is required'),
  phone: z.string().min(5, 'Phone number is required'),
  monthlySpend: z.coerce.number().min(0, 'Must be zero or greater'),
});

type UserFormValues = z.infer<typeof userSchema>;

export function UsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { users, roles, addUser, updateUser, deleteUser, settings } =
    useAppData();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 180);
  const [statusFilter, setStatusFilter] = useState<'All' | UserStatus>('All');
  const [roleFilter, setRoleFilter] = useState<string>('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema) as never,
    defaultValues: {
      name: '',
      email: '',
      role: 'Customer',
      status: 'Active',
      department: 'Operations',
      location: 'San Francisco, US',
      phone: '+1 (415) 555-0199',
      monthlySpend: 149,
    },
  });

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreateModal = () => {
    setEditingUser(null);
    reset({
      name: '',
      email: '',
      role: roles[0]?.name || 'Customer',
      status: 'Active',
      department: 'Operations',
      location: 'New York, US',
      phone: '+1 (212) 555-0120',
      monthlySpend: 149,
    });
    setFormOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    reset({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      department: user.department,
      location: user.location,
      phone: user.phone,
      monthlySpend: user.monthlySpend,
    });
    setFormOpen(true);
  };

  const onSubmit = (values: UserFormValues) => {
    if (editingUser) {
      updateUser(editingUser.id, values);
      toast({
        title: 'User updated',
        description: `${values.name} profile has been saved.`,
        variant: 'success',
      });
    } else {
      addUser(values);
      toast({
        title: 'User added',
        description: `${values.name} has been added to the directory.`,
        variant: 'success',
      });
    }
    setFormOpen(false);
  };

  const filteredUsers = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.location.toLowerCase().includes(q)
      );
    });
  }, [users, debouncedSearch, statusFilter, roleFilter]);

  const statusBadge = (status: UserStatus) => {
    if (status === 'Active') return <Badge variant="success">Active</Badge>;
    if (status === 'Pending') return <Badge variant="warning">Pending</Badge>;
    return <Badge variant="neutral">Inactive</Badge>;
  };

  const columns: DataTableColumn<User>[] = [
    {
      accessorKey: 'name',
      header: 'User',
      cell: ({ row }) => {
        const u = row.original;
        return (
          <div className="flex items-center gap-3">
            <Avatar src={u.avatar} name={u.name} size="sm" />
            <div className="min-w-0">
              <p className="font-medium text-slate-900 dark:text-slate-100">
                {u.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {u.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => (
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
          {row.original.role}
        </span>
      ),
    },
    {
      accessorKey: 'department',
      header: 'Department',
      cell: ({ row }) => (
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {row.original.department}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => statusBadge(row.original.status),
    },
    {
      accessorKey: 'monthlySpend',
      header: 'Monthly Spend',
      cell: ({ row }) => (
        <span className="font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
          {formatCurrency(row.original.monthlySpend, settings.currency)}
        </span>
      ),
    },
    {
      accessorKey: 'joinedAt',
      header: 'Joined',
      cell: ({ row }) => (
        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {formatDate(row.original.joinedAt)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      cell: ({ row }) => {
        const u = row.original;
        return (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => setViewingUser(u)}
              aria-label={`View ${u.name}`}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => openEditModal(u)}
              aria-label={`Edit ${u.name}`}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeletingUser(u)}
              aria-label={`Delete ${u.name}`}
              className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            User Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage workspace accounts, role assignments, and member status.
          </p>
        </div>
        <Button
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          Add User
        </Button>
      </div>

      {/* Filters Toolbar */}
      <Card>
        <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            tabs={[
              { id: 'All', label: 'All', count: users.length },
              {
                id: 'Active',
                label: 'Active',
                count: users.filter((u) => u.status === 'Active').length,
              },
              {
                id: 'Pending',
                label: 'Pending',
                count: users.filter((u) => u.status === 'Pending').length,
              },
              {
                id: 'Inactive',
                label: 'Inactive',
                count: users.filter((u) => u.status === 'Inactive').length,
              },
            ]}
            activeTab={statusFilter}
            onChange={(val) => setStatusFilter(val as 'All' | UserStatus)}
          />

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search name, email, or department..."
              className="sm:w-64"
            />
            <Select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              options={[
                { label: 'All Roles', value: 'All' },
                ...roles.map((r) => ({ label: r.name, value: r.name })),
              ]}
              className="sm:w-44"
            />
          </div>
        </CardContent>
      </Card>

      <DataTable
        data={filteredUsers}
        columns={columns}
        pageSize={5}
        emptyTitle="No matching users"
        emptyDescription="No users matched your current search or status filters."
        emptyAction={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch('');
              setStatusFilter('All');
              setRoleFilter('All');
            }}
          >
            Clear filters
          </Button>
        }
      />

      {/* Add / Edit User Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingUser ? 'Edit User' : 'Add New User'}
        description="Form fields are validated locally using React Hook Form and Zod."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="user-form">
              {editingUser ? 'Save Changes' : 'Create User'}
            </Button>
          </>
        }
      >
        <form
          id="user-form"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              placeholder="Alex Mercer"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="alex@company.com"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Role"
              options={roles.map((r) => ({ label: r.name, value: r.name }))}
              error={errors.role?.message}
              {...register('role')}
            />
            <Select
              label="Status"
              options={[
                { label: 'Active', value: 'Active' },
                { label: 'Pending', value: 'Pending' },
                { label: 'Inactive', value: 'Inactive' },
              ]}
              error={errors.status?.message}
              {...register('status')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Department"
              error={errors.department?.message}
              {...register('department')}
            />
            <Input
              label="Location"
              error={errors.location?.message}
              {...register('location')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Phone Number"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <Input
              label="Monthly Spend ($)"
              type="number"
              error={errors.monthlySpend?.message}
              {...register('monthlySpend')}
            />
          </div>
        </form>
      </Modal>

      {/* User Details Modal */}
      <Modal
        open={Boolean(viewingUser)}
        onClose={() => setViewingUser(null)}
        title="User Profile Details"
        size="md"
        footer={
          viewingUser && (
            <>
              <Button variant="outline" onClick={() => setViewingUser(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  const target = viewingUser;
                  setViewingUser(null);
                  openEditModal(target);
                }}
              >
                Edit Profile
              </Button>
            </>
          )
        }
      >
        {viewingUser && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
              <Avatar
                src={viewingUser.avatar}
                name={viewingUser.name}
                size="xl"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {viewingUser.name}
                  </h3>
                  {statusBadge(viewingUser.status)}
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {viewingUser.email}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {viewingUser.role} · {viewingUser.department}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  Location
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {viewingUser.location}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  Phone
                </dt>
                <dd className="mt-0.5 font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100">
                  {viewingUser.phone}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  Joined Date
                </dt>
                <dd className="mt-0.5 tabular-nums text-slate-900 dark:text-slate-100">
                  {formatDate(viewingUser.joinedAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  Monthly Spend
                </dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCurrency(viewingUser.monthlySpend, settings.currency)}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        title="Delete User Account"
        description={
          deletingUser
            ? `Are you sure you want to remove ${deletingUser.name} (${deletingUser.email}) from the workspace directory?`
            : ''
        }
        confirmLabel="Delete User"
        onConfirm={() => {
          if (deletingUser) {
            deleteUser(deletingUser.id);
            toast({
              title: 'User removed',
              description: `${deletingUser.name} was deleted from demo state.`,
              variant: 'info',
            });
          }
        }}
      />
    </div>
  );
}
