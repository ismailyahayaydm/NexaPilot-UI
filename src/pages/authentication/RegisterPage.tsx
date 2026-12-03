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

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    company: z.string().min(2, 'Company name is required'),
    email: z.string().email('Enter a valid work email'),
    password: z.string().min(8, 'Minimum 8 characters required'),
    confirmPassword: z.string().min(8),
    terms: z.literal(true, {
      message: 'Accept terms to continue',
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (values: RegisterValues) => {
    toast({
      title: 'Demo account created',
      description: `Verification code sent to ${values.email}`,
      variant: 'success',
    });
    navigate('/auth/verify-email');
  };

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-lg">Create your account</CardTitle>
          <CardDescription>
            Provision a new NexaPilot workspace in seconds
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              placeholder="Elena Vance"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Input
              label="Company"
              placeholder="Acme Corp"
              error={errors.company?.message}
              {...register('company')}
            />
          </div>
          <Input
            label="Work Email"
            type="email"
            placeholder="you@company.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Password"
            type="password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Confirm Password"
            type="password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <div>
            <Checkbox
              label="I agree to the Terms of Service and Privacy Policy"
              {...register('terms')}
            />
            {errors.terms && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.terms.message}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full">
            Create Workspace
          </Button>
        </form>

        <div className="border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Already have an account?{' '}
          <Link
            to="/auth/login"
            className="font-medium text-[var(--np-accent)] hover:underline"
          >
            Sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
