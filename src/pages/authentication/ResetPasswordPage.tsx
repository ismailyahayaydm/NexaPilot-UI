import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '../../contexts/ToastContext';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  ProgressBar,
} from '../../components/ui';

const resetSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
  });

  const pwd = watch('password') || '';
  const strength = Math.min(
    100,
    (pwd.length >= 8 ? 40 : pwd.length * 4) +
      (/[A-Z]/.test(pwd) ? 20 : 0) +
      (/[0-9]/.test(pwd) ? 20 : 0) +
      (/[^A-Za-z0-9]/.test(pwd) ? 20 : 0)
  );

  const onSubmit = () => {
    toast({
      title: 'Password updated (Demo)',
      description: 'You can now sign in with your new credentials.',
      variant: 'success',
    });
    navigate('/auth/login');
  };

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-lg">Set a new password</CardTitle>
          <CardDescription>
            Choose a strong password for your workspace account
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="New Password"
            type="password"
            error={errors.password?.message}
            {...register('password')}
          />
          <ProgressBar
            label="Password strength"
            value={strength}
            showValue
            tone={strength >= 80 ? 'success' : strength >= 50 ? 'warning' : 'danger'}
          />
          <Input
            label="Confirm New Password"
            type="password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button type="submit" className="w-full">
            Update Password
          </Button>
        </form>

        <div className="border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <Link
            to="/auth/login"
            className="font-medium text-[var(--np-accent)] hover:underline"
          >
            Return to Sign In
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
