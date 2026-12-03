import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '../../components/ui';

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [code, setCode] = useState('482910');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Enter the 6-digit verification code.');
      return;
    }
    setError('');
    toast({
      title: 'Email verified (Demo)',
      description: 'Your workspace is ready.',
      variant: 'success',
    });
    navigate('/');
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[var(--np-accent)] dark:bg-blue-950/60 shrink-0">
            <MailCheck className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-lg">Verify your email</CardTitle>
            <CardDescription>
              Enter the 6-digit code sent to your inbox
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleVerify} className="space-y-4">
          <Input
            label="6-Digit Verification Code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            error={error}
            className="font-mono tracking-[0.25em] text-center"
          />
          <Button type="submit" className="w-full">
            Verify & Continue
          </Button>
        </form>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <button
            type="button"
            disabled={cooldown > 0}
            onClick={() => {
              setCooldown(30);
              toast({
                title: 'Verification code resent (Demo)',
                variant: 'info',
              });
            }}
            className="font-medium text-[var(--np-accent)] hover:underline disabled:opacity-50 cursor-pointer"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
          </button>
          <Link
            to="/auth/login"
            className="hover:text-slate-900 dark:hover:text-slate-200"
          >
            Back to Sign In
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
