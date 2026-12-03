import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2 } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '../../components/ui';

const forgotSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
  });

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-lg">Reset your password</CardTitle>
          <CardDescription>
            Enter your account email to receive a password reset link
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {sentTo ? (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Reset instructions dispatched (Demo)
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                If an account exists for <strong>{sentTo}</strong>, a recovery link has been prepared.
              </p>
            </div>
            <Link to="/auth/reset-password" className="block">
              <Button className="w-full">Continue to Reset Password</Button>
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit((v) => setSentTo(v.email))}
            className="space-y-4"
          >
            <Input
              label="Account Email"
              type="email"
              placeholder="you@company.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Button type="submit" className="w-full">
              Send Reset Link
            </Button>
          </form>
        )}

        <div className="border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Remembered your password?{' '}
          <Link
            to="/auth/login"
            className="font-medium text-[var(--np-accent)] hover:underline"
          >
            Back to Sign In
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
