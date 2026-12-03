import React, { useState } from 'react';
import { Bell, Download, Info, Plus, Settings } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  DatePicker,
  Dropdown,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Modal,
  Pagination,
  ProgressBar,
  SearchInput,
  Select,
  Switch,
  Tabs,
  Tooltip,
} from '../../components/ui';

export function ComponentsPage() {
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [tab, setTab] = useState('overview');
  const [switchVal, setSwitchVal] = useState(true);
  const [searchVal, setSearchVal] = useState('');
  const [dateVal, setDateVal] = useState('2026-12-03');
  const [page, setPage] = useState(1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
          UI Component Library
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Reusable, accessible primitives ready for custom SaaS modules and rapid prototyping.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Buttons & Action Controls</CardTitle>
              <CardDescription>Consistent heights, focus rings, and semantic variants</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />}>
                Primary
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline" leftIcon={<Download className="h-4 w-4" />}>
                Outline
              </Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button loading>Saving</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  toast({
                    title: 'Success toast triggered',
                    description: 'Reusable toast stack supports 4 semantic tones.',
                    variant: 'success',
                  })
                }
              >
                Trigger Toast
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setModalOpen(true)}
              >
                Open Modal
              </Button>
              <Dropdown
                trigger={
                  <Button size="sm" variant="outline" leftIcon={<Settings className="h-3.5 w-3.5" />}>
                    Dropdown Menu
                  </Button>
                }
                items={[
                  {
                    id: '1',
                    label: 'Export JSON',
                    onClick: () => toast({ title: 'Clicked Export JSON', variant: 'info' }),
                  },
                  {
                    id: '2',
                    label: 'Duplicate View',
                    onClick: () => toast({ title: 'Clicked Duplicate View', variant: 'info' }),
                  },
                ]}
              />
              <Tooltip content="Keyboard accessible tooltip">
                <Button size="sm" variant="ghost" leftIcon={<Info className="h-3.5 w-3.5" />}>
                  Hover for Tooltip
                </Button>
              </Tooltip>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Status Badges, Avatars & Breadcrumbs</CardTitle>
              <CardDescription>Semantic state indicators and identity elements</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">Neutral</Badge>
              <Badge variant="info">Digital / Trial</Badge>
              <Badge variant="success">Active / Paid</Badge>
              <Badge variant="warning">Pending</Badge>
              <Badge variant="danger">Overdue</Badge>
            </div>

            <div className="flex items-center gap-3">
              <Avatar name="Elena Vance" src="/src/assets/images/avatar_admin_elena_1796328644321.jpg" size="lg" />
              <Avatar name="Marcus Chen" src="/src/assets/images/avatar_user_marcus_1796328644601.jpg" size="md" />
              <Avatar name="Hannah Lindqvist" size="md" />
              <Avatar name="Noah Patel" size="sm" />
            </div>

            <Breadcrumb
              items={[
                { label: 'Workspace', href: '/' },
                { label: 'Billing', href: '/invoices' },
                { label: 'INV-2026-0412' },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Form Elements & Pickers</CardTitle>
              <CardDescription>Inputs, search, date picker, select, and switches</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Standard Input" placeholder="workspace@nexapilot.io" />
              <Select
                label="Select Control"
                options={[
                  { label: 'Administrator', value: 'admin' },
                  { label: 'Manager', value: 'manager' },
                ]}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SearchInput
                value={searchVal}
                onChange={setSearchVal}
                placeholder="Search records..."
              />
              <DatePicker value={dateVal} onChange={setDateVal} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <Checkbox label="Enable audit logging" defaultChecked />
              <Switch
                label="Live updates"
                checked={switchVal}
                onChange={setSwitchVal}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Alerts, Tabs, Progress & Pagination</CardTitle>
              <CardDescription>Feedback banners and navigation controls</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs
              tabs={[
                { id: 'overview', label: 'Overview' },
                { id: 'metrics', label: 'Metrics', count: 12 },
                { id: 'logs', label: 'Audit Logs' },
              ]}
              activeTab={tab}
              onChange={setTab}
            />
            <Alert variant="info" title="Informational Alert">
              Clean 1px bordered alert component without heavy decorative stripes.
            </Alert>
            <ProgressBar
              label="Monthly API Quota Used"
              value={74}
              showValue
              tone="accent"
            />
            <Pagination
              page={page}
              pageCount={4}
              totalItems={40}
              pageSize={10}
              onPageChange={setPage}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <EmptyState
          icon={<Bell className="h-5 w-5" />}
          title="Empty State Pattern"
          description="Displayed when tables or search queries return zero records."
          action={<Button size="sm">Create Record</Button>}
        />
        <LoadingState rows={3} />
        <ErrorState
          onRetry={() =>
            toast({ title: 'Retry handler triggered', variant: 'info' })
          }
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Reusable Modal Dialog"
        description="Supports Escape key, backdrop click, and responsive max-widths."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setModalOpen(false)}>Confirm</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Modals in NexaPilot UI use consistent spacing, accessible ARIA attributes, and clean header/footer dividers.
        </p>
      </Modal>
    </div>
  );
}
