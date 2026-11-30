import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { IconButton, LoadingState, Text } from '@/components';
import {
  jobChecklistsRepository,
  photoAreasRepository,
  photosRepository,
} from '@/database';
import { computeGuidedChecklist } from '@/features/jobs/guidedChecklist';
import { JobOverviewTablet } from '@/features/jobs/JobOverviewTablet';
import { useEntitlement } from '@/hooks/useEntitlement';
import { useJobDocuments } from '@/hooks/useJobDocuments';
import { useJob } from '@/hooks/useJob';
import { useSignature } from '@/hooks/useSignature';
import { useWorkSummary } from '@/hooks/useWorkSummary';
import { useI18n } from '@/i18n/useI18n';
import { formatPence, linesForReport, pricingTotalPence } from '@/models';
import { formatDate } from '@/utils/format';
import { pluralize } from '@/utils/pluralization';
import { useTheme } from '@/theme';

import type { ReportReadyStat } from '@/features/jobs/guidedChecklist';

type JobDetailPaneContentProps = {
  jobId: string;
  onClose: () => void;
};

/**
 * Job overview content for iPad split view detail pane.
 * Shows full JobOverviewTablet with progress, stats, actions, and documents.
 */
export function JobDetailPaneContent({ jobId, onClose }: JobDetailPaneContentProps) {
  const { colors, spacing } = useTheme();
  const { t } = useI18n();
  const { isPro } = useEntitlement();
  const { job, loading, error, refresh } = useJob(jobId);
  const { documents, refreshOnFocus: refreshDocuments } = useJobDocuments(jobId);
  const { summary } = useWorkSummary(jobId);
  const { signature } = useSignature(jobId);
  
  const [photoCounts, setPhotoCounts] = useState({ before: 0, during: 0, after: 0 });
  const [photoCaptions, setPhotoCaptions] = useState<string[]>([]);
  const [areaName, setAreaName] = useState<string | null>(null);
  const [checklist, setChecklist] = useState<Awaited<ReturnType<typeof jobChecklistsRepository.getChecklist>> | null>(null);

  useEffect(() => {
    refresh();
    photosRepository.countPhotos(jobId).then(setPhotoCounts);
    photosRepository.listPhotos(jobId).then((photos) => {
      const captions = photos.map((p) => p.caption || '').filter(Boolean);
      setPhotoCaptions(captions);
    });
    photoAreasRepository.listAreas(jobId).then((areas) => {
      if (areas.length === 1) {
        setAreaName(areas[0]!.name);
      }
    });
    jobChecklistsRepository.getChecklist(jobId).then(setChecklist);
    void refreshDocuments();
  }, [jobId, refresh, refreshDocuments]);

  const guided = useMemo(() => {
    if (!job) return null;
    return computeGuidedChecklist({
      job,
      photoCounts,
      photoCaptions,
      areaName,
      summary,
      hasSignature: Boolean(signature),
      signatureName: signature?.customerName ?? null,
      signatureDate: signature?.signedAt ?? null,
      checklist,
      isPro,
    });
  }, [job, photoCounts, photoCaptions, areaName, summary, signature, checklist, isPro]);

  const readyStats = useMemo((): ReportReadyStat[] => {
    if (!guided) return [];
    
    const photoTotal = photoCounts.before + photoCounts.during + photoCounts.after;
    const cost = summary ? pricingTotalPence(linesForReport(summary.pricing)) : null;
    const checklistStep = guided.steps.find((s) => s.id === 'checklist');
    const checklistChip = checklistStep?.summaryChips[0]?.label;
    const levelChip = guided.steps.find((s) => s.id === 'level')?.summaryChips[0]?.label;

    return [
      {
        id: 'photos',
        title: pluralize(photoTotal, 'photo'),
        subtitle: t('jobDetail.guided.stats.photosSub'),
      },
      {
        id: 'measure',
        title: pluralize(Math.max(photoCounts.during, 0), 'size'),
        subtitle: t('jobDetail.guided.stats.measureSub'),
      },
      {
        id: 'level',
        title: levelChip
          ? t('jobDetail.guided.levelDegrees', { degrees: levelChip })
          : t('jobDetail.guided.stats.level'),
        subtitle: t('jobDetail.guided.stats.levelSub'),
      },
      {
        id: 'checklist',
        title: checklistChip
          ? t('jobDetail.guided.stats.checklist', {
              checked: checklistChip.split('/')[0] ?? 0,
              total: checklistChip.split('/')[1] ?? 0,
            })
          : t('jobDetail.guided.steps.checklist.title'),
        subtitle: checklist ? t('jobDetail.guided.stats.checklistSub') : t('jobDetail.guided.optional'),
      },
      {
        id: 'notes',
        title: t('jobDetail.guided.stats.notes'),
        subtitle:
          cost !== null
            ? t('jobDetail.guided.stats.notesSub', { cost: formatPence(cost) })
            : t('jobDetail.guided.stats.notesSubEmpty'),
      },
      {
        id: 'signature',
        title: t('jobDetail.guided.stats.signed'),
        subtitle: t('jobDetail.guided.stats.signedSub', {
          date: formatDate(signature?.signedAt ?? undefined),
        }),
      },
    ];
  }, [guided, photoCounts, summary, checklist, signature, t]);

  if (loading || !guided) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <LoadingState />
      </View>
    );
  }

  if (error || !job) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl }}>
        <Text variant="body" color={colors.textSecondary}>
          {error || t('jobDetail.notFound')}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Close sits in flow (not absolute) so it cannot clip the overview header */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'flex-end',
          paddingHorizontal: spacing.md,
          paddingTop: spacing.sm,
          zIndex: 1,
        }}
      >
        <IconButton name="close" accessibilityLabel={t('common.close')} onPress={onClose} />
      </View>

      {/* Job overview with progress, stats, and documents */}
      <JobOverviewTablet
        job={job}
        stats={readyStats}
        documents={documents}
        progressCompleted={guided.completedCount}
        progressTotal={guided.totalCount}
        onCreatePdf={() => {
          onClose();
          router.push(`/job/${job.id}/preview`);
        }}
        onSend={() => {
          onClose();
          router.push(`/job/${job.id}/preview`);
        }}
        onChangeTemplate={() => {
          onClose();
          router.push(`/job/${job.id}/generate`);
        }}
        onOpenDocument={(docId) => {
          onClose();
          router.push(`/document/${docId}`);
        }}
        onCreateReport={() => {
          onClose();
          router.push(`/job/${job.id}/preview`);
        }}
        onConvertQuote={() => {
          onClose();
          router.push(`/job/${job.id}`);
        }}
        onMarkPaid={() => {
          onClose();
          router.push(`/job/${job.id}`);
        }}
        onRemind={() => {
          onClose();
          router.push(`/job/${job.id}`);
        }}
        onNewDocument={() => {
          onClose();
          router.push(`/job/${job.id}`);
        }}
      />
    </View>
  );
}
