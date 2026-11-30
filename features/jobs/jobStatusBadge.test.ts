import type { Job } from '@/models';
import translations from '@/i18n/locales/en-US';

import { deriveJobStatusBadge } from './jobStatusBadge';

// Helper to get nested translation keys
const getNestedValue = (obj: any, path: string): string | undefined => {
  const keys = path.split('.');
  let current = obj;
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = current[key];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' ? current : undefined;
};

const mockT = (key: string) => {
  return getNestedValue(translations, key) || `[missing: ${key}]`;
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
    expect(badge.label).toBe('complete');
    expect(badge.tone).toBe('success');
  });

  it('returns In Progress with warning tone when job status is in_progress', () => {
    const job = { ...baseJob, status: 'in_progress' as const };
    const badge = deriveJobStatusBadge(job, false, mockT);
    expect(badge.label).toBe('In progress');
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
    expect(badge.label).toBe('complete');
    expect(badge.tone).toBe('success');
  });

  it('all i18n keys used by deriveJobStatusBadge exist in en-US', () => {
    const testCases = [
      { job: { ...baseJob, status: 'complete' as const }, reportComplete: true },
      { job: { ...baseJob, status: 'in_progress' as const }, reportComplete: false },
      { job: { ...baseJob, status: 'draft' as const }, reportComplete: false },
    ];

    testCases.forEach(({ job, reportComplete }) => {
      const badge = deriveJobStatusBadge(job, reportComplete, mockT);
      // If key is missing, mockT returns '[missing: key]'
      expect(badge.label).not.toMatch(/^\[missing:/);
    });
  });
});
