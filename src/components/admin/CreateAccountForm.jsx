'use client';

import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Button } from '@/components/ui/Button.jsx';
import { Card, CardHeader } from '@/components/ui/Card.jsx';
import { Input } from '@/components/ui/Input.jsx';

const EMPTY = { name: '', email: '', password: '', role: 'business_owner' };

export function CreateAccountForm({ onCreated, onError }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    onError?.('');
    setSaving(true);

    try {
      const email = form.email.trim();
      await api.post('/api/admin/users', { ...form, name: form.name.trim(), email });
      setForm(EMPTY);
      await onCreated?.(`Account created for ${email}.`);
    } catch (error) {
      onError?.(error.message || 'Unable to create the account.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Create account"
        description="Provision a login for a business owner. Public signup is closed."
      />

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Input
          label="Owner name"
          required
          autoComplete="off"
          value={form.name}
          onChange={update('name')}
          placeholder="Aarav Sharma"
        />
        <Input
          label="Email"
          type="email"
          required
          autoComplete="off"
          value={form.email}
          onChange={update('email')}
          placeholder="owner@business.com"
        />
        <Input
          label="Temporary password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={form.password}
          onChange={update('password')}
          placeholder="At least 6 characters"
          hint="Share it with the owner — they can change it after signing in."
        />

        <div>
          <label htmlFor="account-role" className="op-label">
            Role
          </label>
          <select
            id="account-role"
            className="op-input"
            value={form.role}
            onChange={update('role')}
          >
            <option value="business_owner">Business owner</option>
            <option value="super_admin">Super admin</option>
          </select>
        </div>

        <Button type="submit" icon={UserPlus} loading={saving} className="w-full">
          Create account
        </Button>
      </form>
    </Card>
  );
}

export default CreateAccountForm;
