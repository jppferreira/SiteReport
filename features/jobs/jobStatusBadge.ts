import type { BadgeTone } from '@/components';
import type { Job } from '@/models';

export type JobStatusBadge = {
  label: string;
  tone: BadgeTone;
};

/**
 * Derives a status badge from job state and report readiness.
 * Returns badge config (label + tone) for the job overview hero.
 */
export function deriveJobStatusBadge(
  job: Job,
  reportComplete: boolean,
  t: (key: string) => string
): JobStatusBadge {
  // If report is complete, show success status regardless of job.status
  if (reportComplete) {
    return { label: t('common.complete'), tone: 'success' };
  }

  if (job.status === 'complete') {
    return { label: t('common.complete'), tone: 'success' };
  }

  if (job.status === 'in_progress') {
    return { label: t('jobDetail.guided.inProgress'), tone: 'warning' };
  }

  // draft
  return { label: t('jobs.filterStatusDraft'), tone: 'neutral' };
}
