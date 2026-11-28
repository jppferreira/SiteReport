import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, IconButton, StatusBadge, Text } from '@/components';
import type { JobDocument } from '@/database/repositories/documentsRepository';
import { useEntitlement } from '@/hooks/useEntitlement';
import { useI18n } from '@/i18n/useI18n';
import { DocumentKind, formatPence, Job } from '@/models';
import { documentStatusLabel, effectiveStatus } from '@/models';
import { reportTemplateLabel } from '@/services/pdfService';
import { useTheme } from '@/theme';
import { getLayoutTokens } from '@/theme/layoutTokens';
import { useTabletBreakpoint } from '@/hooks/useTabletBreakpoint';
import { formatDate } from '@/utils/format';

import type { ReportReadyStat } from './guidedChecklist';

type JobOverviewTabletProps = {
  job: Job;
  stats: ReportReadyStat[];
  documents: JobDocument[];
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
      {/* Hero Section */}
      <View style={[styles.hero, { gap: spacing.sm }]}>
        <View style={styles.heroRow}>
          <Text variant="h2" numberOfLines={2} style={{ flex: 1 }}>
            {job.title}
          </Text>
          <StatusBadge
            label={job.status === 'complete' ? t('common.complete') : t('jobs.filterStatusDraft')}
            variant={job.status === 'complete' ? 'success' : 'neutral'}
          />
        </View>
        {job.customerName ? (
          <Text variant="body" color={colors.textSecondary}>
            {job.customerName}
          </Text>
        ) : null}
        {job.address ? (
          <Text variant="bodySmall" color={colors.textSecondary}>
            {job.address}
          </Text>
        ) : null}
        <Text variant="caption" color={colors.textTertiary}>
          {formatDate(job.jobDate)}
        </Text>
      </View>

      {/* Stats Row */}
      <View style={[styles.statsRow, { gap: spacing.sm }]}>
        {stats.map((stat) => (
          <Card
            key={stat.id}
            style={[
              styles.statCard,
              { backgroundColor: colors.surface, borderRadius: radius.lg },
            ]}
          >
            <Text variant="caption" color={colors.textSecondary} numberOfLines={1}>
              {stat.subtitle}
            </Text>
            <Text variant="h3" numberOfLines={1} style={{ marginTop: 4 }}>
              {stat.title}
            </Text>
          </Card>
        ))}
      </View>

      {/* Template Card */}
      <Card
        onPress={onChangeTemplate}
        style={[
          styles.templateCard,
          {
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            padding: spacing.lg,
          },
        ]}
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
        <Button
          label={t('jobDetail.guided.ctaCreatePdf')}
          icon={<Ionicons name="document-text-outline" size={20} color={colors.textInverse} />}
          onPress={onCreatePdf}
          style={{ flex: 1 }}
        />
        <Button
          variant="secondary"
          label={t('jobDetail.guided.sendToCustomer')}
          icon={<Ionicons name="paper-plane-outline" size={20} color={colors.textPrimary} />}
          onPress={onSend}
          style={{ flex: 1 }}
        />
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
            style={[
              styles.emptyCard,
              {
                backgroundColor: colors.surfaceSunken,
                borderRadius: radius.lg,
                padding: spacing.lg,
              },
            ]}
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
  document: JobDocument;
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

  const statusLabel = documentStatusLabel(
    document.kind as DocumentKind,
    effectiveStatus({
      kind: document.kind as DocumentKind,
      status: document.status,
      dueDate: document.dueDate,
    })
  );

  return (
    <Card
      onPress={onPress}
      style={[
        styles.docRow,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          padding: spacing.md,
        },
      ]}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <Text variant="bodyMedium">{kindLabel}</Text>
        <Text variant="caption" color={colors.textSecondary}>
          {statusLabel}
          {document.totalPence != null ? ` · ${formatPence(document.totalPence)}` : ''}
        </Text>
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
  statsRow: {
    flexDirection: 'row',
  },
  statCard: {
    flex: 1,
    padding: 16,
    minHeight: 80,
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
