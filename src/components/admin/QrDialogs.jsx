'use client';

import { useEffect, useState } from 'react';
import { QrCode } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { Button } from '@/components/ui/Button.jsx';
import { Alert, Field, Modal, Select, inputClass } from '@/components/admin/AdminUI.jsx';

export const CARD_TYPES = [
  { value: 'nfc_card', label: 'NFC card' },
  { value: 'acrylic_stand', label: 'Acrylic stand' },
  { value: 'wooden_stand', label: 'Wooden stand' },
  { value: 'table_sticker', label: 'Table sticker' },
  { value: 'metal_card', label: 'Metal card' },
  { value: 'custom', label: 'Custom' },
];

export function cardTypeLabel(value) {
  return CARD_TYPES.find((type) => type.value === value)?.label || value || '-';
}

export function GenerateBatchModal({ open, onClose, onDone }) {
  const [form, setForm] = useState({
    count: 25,
    groupName: '',
    prefix: 'qr_',
    cardType: 'nfc_card',
    notes: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) setError('');
  }, [open]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      const payload = await api.rawPost('/api/admin/bulk-qr/generate', {
        ...form,
        count: Number(form.count),
      });
      onDone?.(payload?.message || 'Batch generated.');
      onClose?.();
    } catch (err) {
      setError(err.message || 'Unable to generate this batch.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Generate QR / NFC batch"
      description="Creates unique permanent codes bound to /p/<code>. Poll them per card, print them, or export the ZIP."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" onClick={submit} loading={busy}>
            <QrCode className="h-4 w-4" /> Generate {form.count || 0} codes
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5">
        {error && <Alert tone="error">{error}</Alert>}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="How many assets?" hint="1 to 500 per batch.">
            <input
              type="number"
              min="1"
              max="500"
              className={inputClass}
              value={form.count}
              onChange={(event) => setForm((prev) => ({ ...prev, count: event.target.value }))}
            />
          </Field>
          <Field label="Code prefix" hint="Lowercase letters, numbers, _ or -.">
            <input
              className={inputClass}
              value={form.prefix}
              onChange={(event) => setForm((prev) => ({ ...prev, prefix: event.target.value }))}
              placeholder="qr_"
            />
          </Field>
        </div>

        <Field label="Batch / group name" hint="Use a group name you can print on the packing slip.">
          <input
            className={inputClass}
            value={form.groupName}
            onChange={(event) => setForm((prev) => ({ ...prev, groupName: event.target.value }))}
            placeholder="NFC Card Batch - Diwali 2026"
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Hardware type">
            <Select
              value={form.cardType}
              onChange={(event) => setForm((prev) => ({ ...prev, cardType: event.target.value }))}
              options={CARD_TYPES}
              className="w-full"
            />
          </Field>
          <Field label="Internal notes">
            <input
              className={inputClass}
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              placeholder="Optional"
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

export function AssignByCodeModal({ open, onClose, businesses, onDone, initialCode = '' }) {
  const [form, setForm] = useState({ code: initialCode || '', businessId: '', groupName: '', notes: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm({ code: initialCode || '', businessId: '', groupName: '', notes: '' });
      setError('');
    }
  }, [open, initialCode]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      const payload = await api.rawPost('/api/admin/bulk-qr/assign-by-code', {
        code: form.code.trim(),
        businessId: form.businessId,
        groupName: form.groupName.trim() || undefined,
        notes: form.notes.trim() || undefined,
      });
      onDone?.(payload?.message || 'Asset linked.');
      onClose?.();
    } catch (err) {
      setError(err.message || 'Unable to link this code.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Assign by code"
      description="Typed or scanned a physical card? Paste its code and bind it to a business instantly."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" onClick={submit} loading={busy} disabled={!form.code.trim() || !form.businessId}>
            Link asset
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5">
        {error && <Alert tone="error">{error}</Alert>}

        <Field label="QR code ID" hint="For example qr_9f31a2b4. Unknown codes are created on the fly.">
          <input
            className={`${inputClass} font-mono text-[13px]`}
            value={form.code}
            onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value }))}
            placeholder="qr_xxxxxxxx"
            autoFocus
          />
        </Field>

        <Field label="Business">
          <Select
            value={form.businessId}
            onChange={(event) => setForm((prev) => ({ ...prev, businessId: event.target.value }))}
            options={[{ value: '', label: 'Select a business' }, ...businesses.map((business) => ({ value: business._id, label: business.name }))]}
            className="w-full"
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Group name" hint="Optional.">
            <input
              className={inputClass}
              value={form.groupName}
              onChange={(event) => setForm((prev) => ({ ...prev, groupName: event.target.value }))}
              placeholder="Direct assigned"
            />
          </Field>
          <Field label="Notes" hint="Optional.">
            <input
              className={inputClass}
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              placeholder="Counter card #4"
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

export function MoveToGroupModal({ open, count, groups, onClose, onDone }) {
  const [groupName, setGroupName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setGroupName('');
      setError('');
    }
  }, [open]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onDone(groupName.trim());
      onClose?.();
    } catch (err) {
      setError(err.message || 'Unable to move these assets.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Move ${count} asset${count === 1 ? '' : 's'} to a group`}
      description="Groups make packing and ZIP exports predictable."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" onClick={submit} loading={busy} disabled={!groupName.trim()}>
            Move assets
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Group name">
          <input
            className={inputClass}
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            placeholder="Mumbai cafes - wave 2"
            list="qr-group-suggestions"
            autoFocus
          />
        </Field>
        <datalist id="qr-group-suggestions">
          {groups.map((group) => (
            <option key={group.name} value={group.name} />
          ))}
        </datalist>
        {groups.length > 0 && (
          <p className="text-[11px] leading-relaxed text-ink-400">
            Existing groups: {groups.slice(0, 6).map((group) => group.name).join(', ')}
            {groups.length > 6 ? ' and more.' : '.'}
          </p>
        )}
      </form>
    </Modal>
  );
}

export function RenameGroupModal({ open, group, onClose, onDone }) {
  const [groupName, setGroupName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setGroupName(group?.name || '');
      setError('');
    }
  }, [open, group]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = await api.rawPost('/api/admin/bulk-qr/group/rename', {
        oldGroupName: group?.name,
        newGroupName: groupName.trim(),
      });
      onDone?.(payload?.message || 'Group renamed.');
      onClose?.();
    } catch (err) {
      setError(err.message || 'Unable to rename this group.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Rename group"
      description={group ? `${group.count} assets currently sit in "${group.name}".` : ''}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" onClick={submit} loading={busy} disabled={!groupName.trim()}>
            Rename
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="New group name">
          <input
            className={inputClass}
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            autoFocus
          />
        </Field>
      </form>
    </Modal>
  );
}
