'use client';

import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Button } from '@/components/ui/Button.jsx';
import { Card, CardHeader } from '@/components/ui/Card.jsx';
import { Input } from '@/components/ui/Input.jsx';

const EMPTY = { currentPassword: '', newPassword: '', confirm: '' };

export function ChangePasswordCard({ onSaved, onError }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    onError?.('');

    if (form.newPassword.length < 6) {
      onError?.('New password must be at least 6 characters long.');
      return;
    }
    if (form.newPassword !== form.confirm) {
      onError?.('The two new passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      await api.put('/api/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(EMPTY);
      onSaved?.('Your password has been updated.');
    } catch (error) {
      onError?.(error.message || 'Unable to update your password.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Change your password" description="Only affects your own admin login." />

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Input
          label="Current password"
          type="password"
          required
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={update('currentPassword')}
        />
        <Input
          label="New password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={form.newPassword}
          onChange={update('newPassword')}
          placeholder="At least 6 characters"
        />
        <Input
          label="Confirm new password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={form.confirm}
          onChange={update('confirm')}
        />

        <Button type="submit" variant="secondary" icon={KeyRound} loading={saving} className="w-full">
          Update password
        </Button>
      </form>
    </Card>
  );
}

export default ChangePasswordCard;
