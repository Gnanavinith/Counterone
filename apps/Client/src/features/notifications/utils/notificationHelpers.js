import {
  AlertTriangle,
  ArrowLeftRight,
  Ban,
  Bell,
  Clock,
  Package,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';

export const NOTIFICATION_ICON_MAP = {
  low_stock: { Icon: Package, tone: 'text-[var(--accent)]' },
  transfer: { Icon: ArrowLeftRight, tone: 'text-[var(--primary)]' },
  approval: { Icon: ShieldCheck, tone: 'text-[var(--primary)]' },
  customer_due: { Icon: Clock, tone: 'text-[var(--danger)]' },
  supplier_due: { Icon: Truck, tone: 'text-[var(--danger)]' },
  counter_mismatch: { Icon: AlertTriangle, tone: 'text-[var(--danger)]' },
  bill_cancelled: { Icon: Ban, tone: 'text-[var(--danger)]' },
  sync_failure: { Icon: RefreshCw, tone: 'text-[var(--danger)]' },
};

export function getNotificationVisual(type) {
  return NOTIFICATION_ICON_MAP[type] || { Icon: Bell, tone: 'text-[var(--muted)]' };
}

export function formatTimeAgo(value) {
  if (!value) return '';
  const diffMs = Date.now() - new Date(value).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) return 'Just now';

  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
}
