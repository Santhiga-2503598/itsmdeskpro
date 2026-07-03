import type { Priority, IncidentStatus, ServiceRequestStatus, ProblemStatus, ChangeStatus, AssetStatus, LicenseStatus, KnownErrorStatus } from '../../types';

export function PriorityBadge({ priority }: { priority: Priority }) {
  const cls = { P1: 'priority-p1', P2: 'priority-p2', P3: 'priority-p3', P4: 'priority-p4' }[priority];
  return <span className={cls}>{priority}</span>;
}

export function IncidentStatusBadge({ status }: { status: IncidentStatus }) {
  const map: Record<IncidentStatus, string> = {
    OPEN: 'status-open', IN_PROGRESS: 'status-progress', PENDING: 'status-pending',
    RESOLVED: 'status-resolved', CLOSED: 'status-closed', REOPENED: 'status-reopened'
  };
  return <span className={map[status]}>{status.replace('_', ' ')}</span>;
}

export function ServiceRequestStatusBadge({ status }: { status: ServiceRequestStatus }) {
  const map: Record<ServiceRequestStatus, string> = {
    SUBMITTED: 'badge-blue', IN_PROGRESS: 'badge-purple', PENDING_APPROVAL: 'badge-yellow',
    FULFILLED: 'badge-green', REJECTED: 'badge-red', CANCELLED: 'badge-gray'
  };
  return <span className={map[status]}>{status.replace('_', ' ')}</span>;
}

export function ProblemStatusBadge({ status }: { status: ProblemStatus }) {
  const map: Record<ProblemStatus, string> = {
    OPEN: 'badge-blue', UNDER_INVESTIGATION: 'badge-purple', KNOWN_ERROR: 'badge-orange',
    RESOLVED: 'badge-green', CLOSED: 'badge-gray'
  };
  return <span className={map[status]}>{status.replace(/_/g, ' ')}</span>;
}

export function ChangeStatusBadge({ status }: { status: ChangeStatus }) {
  const map: Record<ChangeStatus, string> = {
    DRAFT: 'badge-gray', SUBMITTED: 'badge-blue', CAB_REVIEW: 'badge-purple',
    APPROVED: 'badge-green', SCHEDULED: 'badge-blue', IMPLEMENTED: 'badge-green',
    PIR_PENDING: 'badge-yellow', CLOSED: 'badge-gray', REJECTED: 'badge-red'
  };
  return <span className={map[status]}>{status.replace(/_/g, ' ')}</span>;
}

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  const map: Record<AssetStatus, string> = {
    IN_USE: 'badge-green', IN_STOCK: 'badge-blue', UNDER_REPAIR: 'badge-yellow',
    RETIRED: 'badge-gray', DISPOSED: 'badge-red'
  };
  return <span className={map[status]}>{status.replace('_', ' ')}</span>;
}

export function LicenseStatusBadge({ status }: { status: LicenseStatus }) {
  const map: Record<LicenseStatus, string> = {
    ACTIVE: 'badge-green', EXPIRED: 'badge-red', UNDER_RENEWAL: 'badge-yellow'
  };
  return <span className={map[status]}>{status.replace('_', ' ')}</span>;
}

export function RiskBadge({ risk }: { risk: string }) {
  const map: Record<string, string> = { LOW: 'badge-green', MEDIUM: 'badge-yellow', HIGH: 'badge-orange', CRITICAL: 'badge-red' };
  return <span className={map[risk] ?? 'badge-gray'}>{risk}</span>;
}
