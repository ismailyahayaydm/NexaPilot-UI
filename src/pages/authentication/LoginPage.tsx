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
  Checkbox,
  Input,
} from '../../components/ui';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'elena.vance@nexapilot.io',
      password: 'demo-password-2026',
      remember: true,
    },
  });

  const onSubmit = (values: LoginValues) => {
    toast({
      title: 'Signed in (Demo Mode)',
      description: `Welcome back, ${values.email}`,
      variant: 'success',
    });
    navigate('/');
  };

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-lg">Sign in to NexaPilot</CardTitle>
          <CardDescription>
            Enter your workspace credentials or use the demo account below
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Work Email"
            type="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Password"
            type="password"
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="flex items-center justify-between">
            <Checkbox label="Keep me signed in" {...register('remember')} />
            <Link
              to="/auth/forgot-password"
              className="text-xs font-medium text-[var(--np-accent)] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Button type="submit" className="w-full">
            Sign In
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => {
              setValue('email', 'elena.vance@nexapilot.io');
              setValue('password', 'demo-password-2026');
              toast({
                title: 'Demo credentials filled',
                variant: 'info',
              });
            }}
          >
            Fill Demo Credentials
          </Button>
        </form>

        <div className="border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Don&apos;t have an account?{' '}
          <Link
            to="/auth/register"
            className="font-medium text-[var(--np-accent)] hover:underline"
          >
            Create workspace account
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
