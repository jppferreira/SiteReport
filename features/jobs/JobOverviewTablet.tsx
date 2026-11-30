import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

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
  
  // Title-case the badge label for display
  const displayBadgeLabel = statusBadge.label.charAt(0).toUpperCase() + statusBadge.label.slice(1).toLowerCase();

  // Calculate total from pricing if available
  const totalPence = documents
    .filter((d) => d.kind === 'quote' || d.kind === 'invoice')
    .reduce((sum, d) => sum + (d.totalPence ?? 0), 0);

  return (
    <ScrollView
      contentContainerStyle={{
        maxWidth: layout.contentMaxWidth,
        alignSelf: 'center',
        width: '100%',
        padding: layout.panePadding,
        paddingTop: spacing.sm,
        paddingBottom: spacing.xl,
        gap: spacing.lg,
      }}
    >
      {/* Header Row: Title, Badge, Started Date */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' }}>
        <Text variant="h2" numberOfLines={1} style={{ flex: 1 }}>
          {job.title}
        </Text>
        <StatusBadge label={displayBadgeLabel} tone={statusBadge.tone} />
        <View
          style={{
            backgroundColor: colors.surfaceSunken,
            borderRadius: radius.pill,
            paddingHorizontal: spacing.sm,
            paddingVertical: spacing.xs,
          }}
        >
          <Text variant="caption" color={colors.textSecondary}>
            Started {formatDate(job.jobDate)}
          </Text>
        </View>
      </View>

      {job.customerName ? (
        <Text variant="body" color={colors.textSecondary} numberOfLines={1}>
          {job.customerName} {job.address ? `· ${job.address}` : ''}
        </Text>
      ) : null}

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

      {/* Stats Card with 2-column grid */}
      <Card
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: spacing.md,
        }}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          {stats.slice(0, 6).map((stat) => (
            <View
              key={stat.id}
              style={{
                width: 'calc(50% - 8px)' as any,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.sm,
              }}
            >
              <Ionicons
                name={
                  stat.id === 'photos'
                    ? 'images-outline'
                    : stat.id === 'measure'
                      ? 'resize-outline'
                      : stat.id === 'checklist'
                        ? 'list-outline'
                        : stat.id === 'notes'
                          ? 'document-text-outline'
                          : stat.id === 'signature'
                            ? 'create-outline'
                            : 'cash-outline'
                }
                size={20}
                color={colors.textSecondary}
              />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="bodyMedium" numberOfLines={1} style={{ fontWeight: '600' }}>
                  {stat.title}
                </Text>
                <Text variant="caption" color={colors.textSecondary} numberOfLines={1}>
                  {stat.subtitle}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Card>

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
          <Text variant="h3">Documents</Text>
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
          <View style={{ flexDirection: 'column' }}>
            {sortedDocs.map((doc, index) => (
              <DocumentTimelineRow
                key={doc.id}
                document={doc}
                isPro={isPro}
                isLast={index === sortedDocs.length - 1}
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
  isLast: boolean;
  onPress: () => void;
  onConvertQuote: (id: string) => void;
  onMarkPaid: (id: string) => void;
  onRemind: (id: string) => void;
};

function DocumentTimelineRow({
  document,
  isLast,
  onPress,
  onMarkPaid,
  onRemind,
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

  // Show actions for unpaid invoices or overdue docs
  const showMarkPaid = document.kind === 'invoice' && status !== 'paid';
  const showReminder = status === 'overdue';

  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      {/* Timeline connector */}
      <View style={{ alignItems: 'center', paddingTop: spacing.md, width: 20 }}>
        <View
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: colors.accent,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="checkmark" size={12} color={colors.accentOnAccent} />
        </View>
        {/* Vertical connector line - hide for last item */}
        {!isLast && (
          <View
            style={{
              width: 2,
              flex: 1,
              backgroundColor: colors.border,
              marginTop: spacing.xs,
            }}
          />
        )}
      </View>

      {/* Document card */}
      <View style={{ flex: 1 }}>
        <Card
          onPress={onPress}
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.md,
            padding: spacing.md,
            gap: spacing.md,
            flex: 1,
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            <Text variant="bodyMedium" numberOfLines={1} style={{ flex: 1 }}>
              {kindLabel}
            </Text>
            {document.number && (
              <Text variant="caption" color={colors.textTertiary}>
                {document.number}
              </Text>
            )}
          </View>
          <Text variant="caption" color={colors.textTertiary}>
            {formatDate(document.createdAt)}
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
      </View>

      {(showMarkPaid || showReminder) && (
        <View style={{ flexDirection: 'row', gap: spacing.xs, paddingLeft: 32 }}>
          {showMarkPaid && (
            <Pressable
              onPress={() => onMarkPaid(document.id)}
              style={{
                backgroundColor: colors.accentSoft,
                borderRadius: radius.sm,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xs,
              }}
            >
              <Text variant="caption" color={colors.accent} style={{ fontWeight: '600' }}>
                Mark paid
              </Text>
            </Pressable>
          )}
          {showReminder && (
            <Pressable
              onPress={() => onRemind(document.id)}
              style={{
                backgroundColor: colors.surfaceSunken,
                borderRadius: radius.sm,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xs,
              }}
            >
              <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '600' }}>
                Send reminder
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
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
