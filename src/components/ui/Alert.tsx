import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn';

interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}

export function Alert({
  variant = 'info',
  title,
  children,
  className,
  action,
}: AlertProps) {
  const styles = {
    info: 'bg-blue-50/70 border-blue-200 text-blue-900 dark:bg-blue-950/40 dark:border-blue-800/60 dark:text-blue-200',
    success:
      'bg-emerald-50/70 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-200',
    warning:
      'bg-amber-50/70 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-200',
    error:
      'bg-red-50/70 border-red-200 text-red-900 dark:bg-red-950/40 dark:border-red-800/60 dark:text-red-200',
  };

  const icons = {
    info: <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />,
    success: (
      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
    ),
    warning: (
      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
    ),
    error: <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />,
  };

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm',
        styles[variant],
        className
      )}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="mt-0.5">{icons[variant]}</div>
        <div className="min-w-0">
          {title && <p className="font-medium leading-snug">{title}</p>}
          <div className={cn('text-xs leading-relaxed opacity-90', title && 'mt-0.5')}>
            {children}
          </div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
