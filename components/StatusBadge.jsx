'use client';

import { CheckCircle2, AlertTriangle, XCircle, HelpCircle } from 'lucide-react';

export function EligibilityBadge({ category }) {
  if (category === 'ELIGIBLE') {
    return (
      <span className="badge badge-eligible">
        <CheckCircle2 size={13} />
        ELIGIBLE
      </span>
    );
  }
  if (category === 'ELIGIBLE WITH GAPS') {
    return (
      <span className="badge badge-gaps">
        <AlertTriangle size={13} />
        ELIGIBLE WITH GAPS
      </span>
    );
  }
  if (category === 'NOT ELIGIBLE') {
    return (
      <span className="badge badge-not-eligible">
        <XCircle size={13} />
        NOT ELIGIBLE
      </span>
    );
  }
  return (
    <span className="badge badge-verify">
      <HelpCircle size={13} />
      NEEDS VERIFICATION
    </span>
  );
}

export function TenderStatusBadge({ status }) {
  if (status === 'Open') {
    return <span className="badge badge-teal">Open</span>;
  }
  if (status === 'Closing Soon') {
    return <span className="badge badge-gaps">Closing Soon</span>;
  }
  if (status === 'Closed' || status === 'Archived') {
    return <span className="badge badge-not-eligible">{status}</span>;
  }
  return <span className="badge badge-neutral">{status || 'Open'}</span>;
}
