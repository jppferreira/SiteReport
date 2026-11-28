import type { Job } from '@/models';

import { deriveJobStatusBadge } from './jobStatusBadge';

const mockT = (key: string) => {
  const map: Record<string, string> = {
    'common.complete': 'Complete',
    'common.inProgress': 'In Progress',
    'jobs.filterStatusDraft': 'Draft',
  };
  return map[key] || key;
};

const baseJob: Job = {
  id: 'job1',
  title: 'Test Job',
  customerName: 'Test Customer',
  address: '123 Test St',
  jobDate: '2026-11-01',
  referenceNumber: null,
  description: null,
  status: 'draft',
  coverPhotoId: null,
  isQuick: false,
  customerId: null,
  createdAt: '2026-11-01T10:00:00Z',
  updatedAt: '2026-11-01T10:00:00Z',
};

describe('deriveJobStatusBadge', () => {
  it('returns Complete with success tone when job status is complete', () => {
    const job = { ...baseJob, status: 'complete' as const };
    const badge = deriveJobStatusBadge(job, true, mockT);
    expect(badge.label).toBe('Complete');
    expect(badge.tone).toBe('success');
  });

  it('returns In Progress with warning tone when job status is in_progress', () => {
    const job = { ...baseJob, status: 'in_progress' as const };
    const badge = deriveJobStatusBadge(job, false, mockT);
    expect(badge.label).toBe('In Progress');
    expect(badge.tone).toBe('warning');
  });

  it('returns Draft with neutral tone when job status is draft', () => {
    const job = { ...baseJob, status: 'draft' as const };
    const badge = deriveJobStatusBadge(job, false, mockT);
    expect(badge.label).toBe('Draft');
    expect(badge.tone).toBe('neutral');
  });

  it('returns Complete even when report is not ready if job is complete', () => {
    const job = { ...baseJob, status: 'complete' as const };
    const badge = deriveJobStatusBadge(job, false, mockT);
    expect(badge.label).toBe('Complete');
    expect(badge.tone).toBe('success');
  });
});
