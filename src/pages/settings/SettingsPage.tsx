import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Monitor, Moon, RotateCcw, Sun } from 'lucide-react';
import { ACCENT_PRESETS, AccentColorId, ThemeMode } from '../../config/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useAppData } from '../../contexts/AppDataContext';
import { useToast } from '../../contexts/ToastContext';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  Select,
  Switch,
  Tabs,
  Textarea,
} from '../../components/ui';
import { cn } from '../../utils/cn';

const companySchema = z.object({
  companyName: z.string().min(2, 'Company name required'),
  companyEmail: z.string().email('Valid email required'),
  companyWebsite: z.string().url('Enter a valid URL'),
  taxId: z.string().min(3, 'Tax ID required'),
  address: z.string().min(5, 'Address required'),
  currency: z.enum(['USD', 'EUR', 'GBP']),
  timezone: z.string().min(2),
});

const profileSchema = z.object({
  adminName: z.string().min(2, 'Name is required'),
  adminEmail: z.string().email('Valid email required'),
  adminTitle: z.string().min(2, 'Title is required'),
  adminBio: z.string().min(5, 'Bio is required'),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, 'Enter current password'),
    newPassword: z.string().min(8, 'Minimum 8 characters'),
    confirmPassword: z.string().min(8),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function SettingsPage() {
  const [searchParams] = useSearchParams();
  const { mode, setMode, accent, setAccent, sidebarCollapsed, setSidebarCollapsed } =
    useTheme();
  const { settings, updateSettings, resetDemoData } = useAppData();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState('general');
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && ['general', 'profile', 'security', 'appearance', 'notifications'].includes(t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  const companyForm = useForm<z.infer<typeof companySchema>>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      companyName: settings.companyName,
      companyEmail: settings.companyEmail,
      companyWebsite: settings.companyWebsite,
      taxId: settings.taxId,
      address: settings.address,
      currency: settings.currency,
      timezone: settings.timezone,
    },
  });

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      adminName: settings.adminName,
      adminEmail: settings.adminEmail,
      adminTitle: settings.adminTitle,
      adminBio: settings.adminBio,
    },
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    companyForm.reset({
      companyName: settings.companyName,
      companyEmail: settings.companyEmail,
      companyWebsite: settings.companyWebsite,
      taxId: settings.taxId,
      address: settings.address,
      currency: settings.currency,
      timezone: settings.timezone,
    });
    profileForm.reset({
      adminName: settings.adminName,
      adminEmail: settings.adminEmail,
      adminTitle: settings.adminTitle,
      adminBio: settings.adminBio,
    });
  }, [settings, companyForm, profileForm]);

  const onSaveCompany = (values: z.infer<typeof companySchema>) => {
    updateSettings(values);
    toast({
      title: 'Workspace settings saved',
      description: 'Company details and currency preferences updated.',
      variant: 'success',
    });
  };

  const onSaveProfile = (values: z.infer<typeof profileSchema>) => {
    updateSettings(values);
    toast({
      title: 'Profile updated',
      description: 'Administrator profile saved locally.',
      variant: 'success',
    });
  };

  const onChangePassword = () => {
    passwordForm.reset();
    toast({
      title: 'Password check validated',
      description: 'Demo security form submitted. Connect a backend API in production.',
      variant: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage company metadata, profile preferences, appearance themes, and security options.
        </p>
      </div>

      <Tabs
        variant="underline"
        tabs={[
          { id: 'general', label: 'General & Company' },
          { id: 'profile', label: 'Profile' },
          { id: 'appearance', label: 'Appearance' },
          { id: 'security', label: 'Account & Security' },
          { id: 'notifications', label: 'Notifications' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === 'general' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Company Information</CardTitle>
              <CardDescription>
                Displayed across invoices, financial exports, and workspace headers
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={companyForm.handleSubmit(onSaveCompany)}
              className="space-y-4 max-w-2xl"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Company Name"
                  error={companyForm.formState.errors.companyName?.message}
                  {...companyForm.register('companyName')}
                />
                <Input
                  label="Operations Email"
                  type="email"
                  error={companyForm.formState.errors.companyEmail?.message}
                  {...companyForm.register('companyEmail')}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Website URL"
                  error={companyForm.formState.errors.companyWebsite?.message}
                  {...companyForm.register('companyWebsite')}
                />
                <Input
                  label="Tax / VAT ID"
                  error={companyForm.formState.errors.taxId?.message}
                  {...companyForm.register('taxId')}
                />
              </div>
              <Input
                label="Registered Business Address"
                error={companyForm.formState.errors.address?.message}
                {...companyForm.register('address')}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Display Currency"
                  options={[
                    { label: 'USD ($)', value: 'USD' },
                    { label: 'EUR (€)', value: 'EUR' },
                    { label: 'GBP (£)', value: 'GBP' },
                  ]}
                  {...companyForm.register('currency')}
                />
                <Select
                  label="Workspace Timezone"
                  options={[
                    { label: 'Pacific Time (America/Los_Angeles)', value: 'America/Los_Angeles' },
                    { label: 'Eastern Time (America/New_York)', value: 'America/New_York' },
                    { label: 'London (Europe/London)', value: 'Europe/London' },
                    { label: 'Central European (Europe/Berlin)', value: 'Europe/Berlin' },
                  ]}
                  {...companyForm.register('timezone')}
                />
              </div>
              <div className="pt-2">
                <Button type="submit">Save Company Settings</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'profile' && (
        <Card className="overflow-hidden">
          <div className="relative h-40 w-full bg-slate-200 dark:bg-slate-800 sm:h-48">
            <img
              src={settings.adminCover}
              alt="Workspace profile cover"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <Avatar
                  src={settings.adminAvatar}
                  name={settings.adminName}
                  size="xl"
                  className="ring-4 ring-white dark:ring-[#111827]"
                />
                <div className="pb-0.5 text-white">
                  <p className="text-base font-semibold leading-tight">
                    {settings.adminName}
                  </p>
                  <p className="text-xs text-slate-200">{settings.adminTitle}</p>
                </div>
              </div>
            </div>
          </div>

          <CardHeader>
            <div>
              <CardTitle>Administrator Profile</CardTitle>
              <CardDescription>
                Update your display identity across audit logs and navigation
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 max-w-2xl">
            <form
              onSubmit={profileForm.handleSubmit(onSaveProfile)}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  error={profileForm.formState.errors.adminName?.message}
                  {...profileForm.register('adminName')}
                />
                <Input
                  label="Email Address"
                  type="email"
                  error={profileForm.formState.errors.adminEmail?.message}
                  {...profileForm.register('adminEmail')}
                />
              </div>
              <Input
                label="Role Title"
                error={profileForm.formState.errors.adminTitle?.message}
                {...profileForm.register('adminTitle')}
              />
              <Textarea
                label="Short Bio"
                rows={3}
                error={profileForm.formState.errors.adminBio?.message}
                {...profileForm.register('adminBio')}
              />
              <Button type="submit">Update Profile</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'appearance' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Color Theme</CardTitle>
                <CardDescription>
                  Persisted automatically in localStorage
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-3 gap-3">
                {(
                  [
                    { id: 'light', label: 'Light', icon: Sun },
                    { id: 'dark', label: 'Dark', icon: Moon },
                    { id: 'system', label: 'System', icon: Monitor },
                  ] as { id: ThemeMode; label: string; icon: typeof Sun }[]
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMode(opt.id)}
                      className={cn(
                        'flex flex-col items-center gap-2 rounded-xl border p-4 text-xs font-medium transition-colors cursor-pointer',
                        active
                          ? 'border-[var(--np-accent)] bg-blue-50/50 text-[var(--np-accent)] dark:bg-blue-950/30'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:text-slate-300'
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Primary Accent Preset
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(Object.keys(ACCENT_PRESETS) as AccentColorId[]).map(
                    (key) => {
                      const preset = ACCENT_PRESETS[key];
                      const active = accent === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setAccent(key)}
                          className={cn(
                            'flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer',
                            active
                              ? 'border-[var(--np-accent)] bg-slate-50 dark:bg-slate-800/70'
                              : 'border-slate-200 dark:border-slate-800'
                          )}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: preset.lightHex }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Layout & Navigation</CardTitle>
                <CardDescription>
                  Configure default shell behavior on desktop screens
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <Switch
                label="Compact Sidebar"
                description="Collapse desktop navigation sidebar to icon-only rail"
                checked={sidebarCollapsed}
                onChange={setSidebarCollapsed}
              />
              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Reset Demo Workspace
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Restore all users, invoices, products, orders, and settings back to initial template defaults.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  onClick={() => setResetOpen(true)}
                >
                  Restore Default Demo Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Update Password</CardTitle>
                <CardDescription>
                  Validated locally with React Hook Form & Zod
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={passwordForm.handleSubmit(onChangePassword)}
                className="space-y-4"
              >
                <Input
                  label="Current Password"
                  type="password"
                  error={passwordForm.formState.errors.currentPassword?.message}
                  {...passwordForm.register('currentPassword')}
                />
                <Input
                  label="New Password"
                  type="password"
                  error={passwordForm.formState.errors.newPassword?.message}
                  {...passwordForm.register('newPassword')}
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  error={passwordForm.formState.errors.confirmPassword?.message}
                  {...passwordForm.register('confirmPassword')}
                />
                <Button type="submit">Update Password</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Authentication & Sessions</CardTitle>
                <CardDescription>
                  Security posture and active devices (demo interface)
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <Switch
                label="Two-Factor Authentication (TOTP)"
                description="Require authenticator verification on sign-in"
                checked={settings.twoFactorEnabled}
                onChange={(val) => {
                  updateSettings({ twoFactorEnabled: val });
                  toast({
                    title: val ? '2FA enabled (demo)' : '2FA disabled (demo)',
                    variant: 'info',
                  });
                }}
              />

              <Alert variant="info">
                Security controls in this template demonstrate frontend validation and layout states. Wire these actions to your authentication service in production.
              </Alert>

              <div className="space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800 text-xs">
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  Active Demo Sessions
                </p>
                <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      macOS · Chrome Browser
                    </p>
                    <p className="text-slate-500">San Francisco, US · Current session</p>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'notifications' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Synced directly with the Notification Center module
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-5 max-w-xl">
            {(
              [
                ['emailInvoices', 'Invoice & billing emails', 'Receive receipts and overdue invoice notifications'],
                ['emailSecurity', 'Security alerts', 'Alerts for role changes and SSO certificate updates'],
                ['inAppMentions', 'In-app activity alerts', 'Show badge count and dropdown updates'],
                ['weeklyDigest', 'Weekly executive summary', 'Delivered Mondays at 08:00 local time'],
                ['marketingUpdates', 'Template changelog & releases', 'Product release notes and component updates'],
              ] as [keyof typeof settings.notificationPrefs, string, string][]
            ).map(([key, label, desc]) => (
              <Switch
                key={key}
                label={label}
                description={desc}
                checked={settings.notificationPrefs[key]}
                onChange={(checked) => {
                  updateSettings({
                    notificationPrefs: {
                      ...settings.notificationPrefs,
                      [key]: checked,
                    },
                  });
                  toast({
                    title: 'Notification preference updated',
                    variant: 'success',
                  });
                }}
              />
            ))}
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Restore Default Demo Data"
        description="This will reset any users, products, invoices, or settings you modified back to the initial NexaPilot UI template dataset."
        confirmLabel="Reset Data"
        onConfirm={() => {
          resetDemoData();
          toast({
            title: 'Demo dataset restored',
            description: 'All modules have been reset to default template data.',
            variant: 'success',
          });
        }}
      />
    </div>
  );
}
