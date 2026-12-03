import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Pencil, Plus, ShieldCheck } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useToast } from '../../contexts/ToastContext';
import {
  PermissionAction,
  PermissionModule,
  RoleDefinition,
} from '../../types';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  Modal,
  Textarea,
} from '../../components/ui';
import { cn } from '../../utils/cn';

const MODULES: { key: PermissionModule; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard Overview' },
  { key: 'users', label: 'User Management' },
  { key: 'roles', label: 'Roles & Permissions' },
  { key: 'analytics', label: 'Analytics & Exports' },
  { key: 'subscriptions', label: 'Subscriptions & Plans' },
  { key: 'products', label: 'Products & Services' },
  { key: 'orders', label: 'Orders & Transactions' },
  { key: 'invoices', label: 'Invoice Management' },
  { key: 'settings', label: 'Workspace Settings' },
];

const ACTIONS: PermissionAction[] = ['view', 'create', 'edit', 'delete'];

const roleSchema = z.object({
  name: z.string().min(2, 'Role name is required'),
  description: z.string().min(8, 'Provide a brief role description'),
});

type RoleFormValues = z.infer<typeof roleSchema>;

const emptyPermissions = (): RoleDefinition['permissions'] => ({
  dashboard: { view: true, create: false, edit: false, delete: false },
  users: { view: false, create: false, edit: false, delete: false },
  roles: { view: false, create: false, edit: false, delete: false },
  analytics: { view: true, create: false, edit: false, delete: false },
  subscriptions: { view: false, create: false, edit: false, delete: false },
  products: { view: true, create: false, edit: false, delete: false },
  orders: { view: false, create: false, edit: false, delete: false },
  invoices: { view: false, create: false, edit: false, delete: false },
  settings: { view: false, create: false, edit: false, delete: false },
});

export function RolesPage() {
  const { roles, addRole, updateRole, toggleRolePermission } = useAppData();
  const { toast } = useToast();
  const [selectedRoleId, setSelectedRoleId] = useState<string>(
    roles[0]?.id || ''
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleDefinition | null>(null);

  const selectedRole =
    roles.find((r) => r.id === selectedRoleId) || roles[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
  });

  const openCreate = () => {
    setEditingRole(null);
    reset({ name: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (role: RoleDefinition) => {
    setEditingRole(role);
    reset({ name: role.name, description: role.description });
    setModalOpen(true);
  };

  const onSubmit = (values: RoleFormValues) => {
    if (editingRole) {
      updateRole(editingRole.id, values);
      toast({
        title: 'Role updated',
        description: `${values.name} details updated.`,
        variant: 'success',
      });
    } else {
      addRole({
        name: values.name,
        description: values.description,
        permissions: emptyPermissions(),
      });
      toast({
        title: 'Role created',
        description: `${values.name} added to role matrix.`,
        variant: 'success',
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            Roles & Permissions
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Configure workspace role definitions and module access matrices.
          </p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Add Custom Role
        </Button>
      </div>

      <Alert variant="info" title="Frontend Access Matrix Demonstration">
        Role assignments and permission checkboxes update local browser state for UI demonstration. Enforce authorization checks on your backend API and token claims before production deployment.
      </Alert>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Role List */}
        <div className="space-y-3 lg:col-span-4">
          {roles.map((role) => {
            const active = selectedRole?.id === role.id;
            return (
              <div
                key={role.id}
                onClick={() => setSelectedRoleId(role.id)}
                className={cn(
                  'rounded-xl border p-4 transition-colors cursor-pointer',
                  active
                    ? 'border-[var(--np-accent)] bg-blue-50/40 dark:bg-blue-950/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[var(--np-accent)] shrink-0" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {role.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="neutral">{role.userCount} users</Badge>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEdit(role);
                      }}
                      aria-label={`Edit ${role.name}`}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {role.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Permission Matrix */}
        <Card className="lg:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>
                Permissions Matrix — {selectedRole?.name}
              </CardTitle>
              <CardDescription>
                Toggle module capabilities for the selected role
              </CardDescription>
            </div>
            {selectedRole?.isSystem && (
              <Badge variant="info">Built-in Role</Badge>
            )}
          </CardHeader>
          <CardContent className="p-0">
            {selectedRole && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
                      <th className="px-5 py-3">Module</th>
                      {ACTIONS.map((action) => (
                        <th key={action} className="px-4 py-3 text-center capitalize">
                          {action}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {MODULES.map((mod) => (
                      <tr
                        key={mod.key}
                        className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                      >
                        <td className="px-5 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          {mod.label}
                        </td>
                        {ACTIONS.map((action) => {
                          const checked =
                            selectedRole.permissions[mod.key]?.[action] ?? false;
                          return (
                            <td key={action} className="px-4 py-3 text-center">
                              <div className="inline-flex justify-center">
                                <Checkbox
                                  aria-label={`${selectedRole.name} ${mod.label} ${action}`}
                                  checked={checked}
                                  onChange={() =>
                                    toggleRolePermission(
                                      selectedRole.id,
                                      mod.key,
                                      action
                                    )
                                  }
                                />
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRole ? 'Edit Role' : 'Create Custom Role'}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="role-form">
              {editingRole ? 'Save Role' : 'Create Role'}
            </Button>
          </>
        }
      >
        <form
          id="role-form"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <Input
            label="Role Name"
            placeholder="Billing Analyst"
            error={errors.name?.message}
            {...register('name')}
          />
          <Textarea
            label="Description"
            rows={3}
            placeholder="Read-only access to invoices, orders, and financial exports."
            error={errors.description?.message}
            {...register('description')}
          />
        </form>
      </Modal>
    </div>
  );
}
