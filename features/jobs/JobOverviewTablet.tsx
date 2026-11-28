import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, CircularProgress, IconButton, StatusBadge, Text } from '@/components';
import { useEntitlement } from '@/hooks/useEntitlement';
import { useI18n } from '@/i18n/useI18n';
import { DocumentKind, formatPence, Job, TradeDocument } from '@/models';
import { documentStatusLabel, effectiveStatus } from '@/models';
import { reportTemplateLabel } from '@/services/pdfService';
import { useTheme } from '@/theme';
import { getLayoutTokens } from '@/theme/layoutTokens';
import { useTabletBreakpoint } from '@/hooks/useTabletBreakpoint';
import { formatDate } from '@/utils/format';
import { pluralize } from '@/utils/pluralization';

import { deriveJobStatusBadge } from './jobStatusBadge';
import type { ReportReadyStat } from './guidedChecklist';

type JobOverviewTabletProps = {
  job: Job;
  stats: ReportReadyStat[];
  documents: TradeDocument[];
  progressCompleted: number;
  progressTotal: number;
  onCreatePdf: () => void;
  onSend: () => void;
  onChangeTemplate: () => void;
  onOpenDocument: (id: string) => void;
  onCreateReport: () => void;
  onConvertQuote: (id: string) => void;
  onMarkPaid: (id: string) => void;
  onRemind: (id: string) => void;
  onNewDocument: () => void;
};

/**
 * iPad-specific job overview layout matching Figma node 294-1311.
 * Shows hero, stats, template card, actions, and documents timeline.
 */
export function JobOverviewTablet({
  job,
  stats,
  documents,
  progressCompleted,
  progressTotal,
  onCreatePdf,
  onSend,
  onChangeTemplate,
  onOpenDocument,
  onCreateReport,
  onConvertQuote,
  onMarkPaid,
  onRemind,
  onNewDocument,
}: JobOverviewTabletProps) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useI18n();
  const { isPro } = useEntitlement();
  const breakpoint = useTabletBreakpoint();
  const layout = getLayoutTokens(breakpoint);

  const sortedDocs = [...documents].sort((a, b) => {
    const aTime = new Date(a.createdAt).getTime();
    const bTime = new Date(b.createdAt).getTime();
    return bTime - aTime;
  });

  const progress = progressTotal > 0 ? progressCompleted / progressTotal : 0;
  const reportComplete = progress === 1;

  const statusBadge = deriveJobStatusBadge(job, reportComplete, t);

  return (
    <ScrollView
      contentContainerStyle={{
        maxWidth: layout.contentMaxWidth,
        alignSelf: 'center',
        width: '100%',
        padding: layout.panePadding,
        paddingBottom: spacing.xl,
        gap: spacing.lg,
      }}
    >
      {/* Header Section */}
      <View style={[styles.hero, { gap: spacing.sm }]}>
        <View style={styles.heroRow}>
          <Text variant="h2" numberOfLines={2} style={{ flex: 1 }}>
            {job.title}
          </Text>
          <StatusBadge label={statusBadge.label} tone={statusBadge.tone} />
        </View>
        {job.customerName ? (
          <Text variant="body" color={colors.textSecondary} numberOfLines={1}>
            {job.customerName}
          </Text>
        ) : null}
        {job.address ? (
          <Text variant="bodySmall" color={colors.textSecondary} numberOfLines={1}>
            {job.address}
          </Text>
        ) : null}
      </View>

      {/* Progress Hero Card */}
      <Card
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.xl,
          padding: spacing.xl,
          alignItems: 'center',
          gap: spacing.md,
        }}
      >
        <CircularProgress progress={progress} size={96} strokeWidth={8}>
          {reportComplete && <Ionicons name="checkmark" size={48} color={colors.accent} />}
        </CircularProgress>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text variant="h3" style={{ textAlign: 'center' }}>
            {reportComplete ? t('jobDetail.guided.reportReadyTitle') : t('jobDetail.guided.inProgress')}
          </Text>
          <Text variant="caption" color={colors.textSecondary} style={{ textAlign: 'center' }}>
            {reportComplete
              ? job.customerName
                ? t('jobDetail.guided.reportReadySubtitle', { title: job.title, customer: job.customerName })
                : t('jobDetail.guided.reportReadySubtitleNoCustomer', { title: job.title })
              : `${progressCompleted} of ${progressTotal} steps complete`}
          </Text>
        </View>
      </Card>

      {/* Stats Grid */}
      <View style={[styles.statsGrid, { gap: spacing.sm }]}>
        {stats.slice(0, 4).map((stat) => (
          <Card
            key={stat.id}
            style={{
              ...styles.statCard,
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              padding: spacing.md,
              gap: spacing.xs,
            }}
          >
            <Text variant="bodyMedium" numberOfLines={1} style={{ fontWeight: '600' }}>
              {stat.title}
            </Text>
            <Text variant="caption" color={colors.textSecondary} numberOfLines={2}>
              {stat.subtitle}
            </Text>
          </Card>
        ))}
      </View>

      {/* Template Card */}
      <Card
        onPress={onChangeTemplate}
        style={{
          ...styles.templateCard,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: spacing.lg,
        }}
      >
        <View style={styles.templateRow}>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <Text variant="bodyMedium">{reportTemplateLabel('modern')}</Text>
            <Text variant="caption" color={colors.textSecondary}>
              {t('jobDetail.guided.templateMeta', { pages: 6 })}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
        </View>
      </Card>

      {/* Primary Actions */}
      <View style={[styles.actionsRow, { gap: spacing.sm }]}>
        <View style={{ flex: 1 }}>
          <Button
            label={t('jobDetail.guided.ctaCreatePdf')}
            icon={<Ionicons name="document-text-outline" size={20} color={colors.textInverse} />}
            onPress={onCreatePdf}
            fullWidth
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            variant="secondary"
            label={t('jobDetail.guided.sendToCustomer')}
            icon={<Ionicons name="paper-plane-outline" size={20} color={colors.textPrimary} />}
            onPress={onSend}
            fullWidth
          />
        </View>
      </View>

      {/* Documents Timeline */}
      <View style={{ gap: spacing.md }}>
        <View style={styles.timelineHeader}>
          <Text variant="h3">{t('jobs.segmentReport')}</Text>
          <IconButton
            name="add-circle-outline"
            size={24}
            accessibilityLabel={t('documents.newDocument')}
            onPress={onNewDocument}
          />
        </View>

        {sortedDocs.length === 0 ? (
          <Card
            style={{
              ...styles.emptyCard,
              backgroundColor: colors.surfaceSunken,
              borderRadius: radius.lg,
              padding: spacing.lg,
            }}
          >
            <Text variant="body" color={colors.textSecondary} style={{ textAlign: 'center' }}>
              {t('documents.emptyDescription')}
            </Text>
          </Card>
        ) : (
          <View style={{ gap: spacing.sm }}>
            {sortedDocs.map((doc) => (
              <DocumentTimelineRow
                key={doc.id}
                document={doc}
                isPro={isPro}
                onPress={() => onOpenDocument(doc.id)}
                onConvertQuote={onConvertQuote}
                onMarkPaid={onMarkPaid}
                onRemind={onRemind}
              />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

type DocumentTimelineRowProps = {
  document: TradeDocument;
  isPro: boolean;
  onPress: () => void;
  onConvertQuote: (id: string) => void;
  onMarkPaid: (id: string) => void;
  onRemind: (id: string) => void;
};

function DocumentTimelineRow({
  document,
  onPress,
}: DocumentTimelineRowProps) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useI18n();

  const kindLabel =
    document.kind === 'quote'
      ? t('jobs.segmentQuote')
      : document.kind === 'report'
        ? t('jobs.segmentReport')
        : t('jobs.segmentInvoice');

  const status = effectiveStatus({
    kind: document.kind as DocumentKind,
    status: document.status,
    dueDate: document.dueDate,
  });
  const statusLabel = documentStatusLabel(document.kind as DocumentKind, status);

  const kindIcon =
    document.kind === 'quote'
      ? 'document-text-outline'
      : document.kind === 'invoice'
        ? 'card-outline'
        : 'reader-outline';

  const badgeTone =
    status === 'paid' || status === 'accepted' ? 'success' : status === 'overdue' ? 'destructive' : 'neutral';

  return (
    <Card
      onPress={onPress}
      style={{
        ...styles.docRow,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        padding: spacing.md,
        gap: spacing.md,
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: colors.surfaceSunken,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={kindIcon} size={18} color={colors.textSecondary} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text variant="bodyMedium" numberOfLines={1}>
          {kindLabel}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' }}>
          <StatusBadge label={statusLabel} tone={badgeTone} />
          {document.totalPence != null && (
            <Text variant="caption" color={colors.textSecondary} numberOfLines={1}>
              {formatPence(document.totalPence)}
            </Text>
          )}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingVertical: 8,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statCard: {
    width: '48%',
    minHeight: 90,
  },
  templateCard: {
    minHeight: 72,
  },
  templateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionsRow: {
    flexDirection: 'row',
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyCard: {
    minHeight: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
  },
});
