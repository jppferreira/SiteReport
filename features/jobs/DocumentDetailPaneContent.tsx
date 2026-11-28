import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, IconButton, LoadingState, StatusBadge, Text } from '@/components';
import { documentsRepository } from '@/database';
import { useI18n } from '@/i18n/useI18n';
import type { TradeDocument } from '@/models';
import { documentStatusLabel, effectiveStatus, formatPence, pricingTotalsFromSnapshot } from '@/models';
import { useTheme } from '@/theme';
import { formatDate } from '@/utils/format';

type DocumentDetailPaneContentProps = {
  documentId: string;
  onClose: () => void;
};

/**
 * Document detail content for iPad split view detail pane.
 * Shows document header, status, timeline, and quick actions.
 */
export function DocumentDetailPaneContent({ documentId, onClose }: DocumentDetailPaneContentProps) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useI18n();
  const [doc, setDoc] = useState<TradeDocument | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const loaded = await documentsRepository.getDocument(documentId);
      setDoc(loaded);
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    void load();
  }, [load]);

  // Parse pricing from JSON (must be before early returns)
  const pricing = useMemo(() => {
    if (!doc?.pricingSnapshotJson) return null;
    try {
      return pricingTotalsFromSnapshot(doc.pricingSnapshotJson);
    } catch {
      return null;
    }
  }, [doc?.pricingSnapshotJson]);

  // Group lines by category (must be before early returns)
  const priceLines = useMemo(() => {
    if (!doc?.pricingSnapshotJson) return { materials: [], labour: [], other: [] };
    try {
      const parsed = JSON.parse(doc.pricingSnapshotJson);
      const lines = parsed.lines || [];
      return {
        materials: lines.filter((l: any) => l.category === 'materials'),
        labour: lines.filter((l: any) => l.category === 'labour'),
        other: lines.filter((l: any) => l.category === 'other' || !l.category),
      };
    } catch {
      return { materials: [], labour: [], other: [] };
    }
  }, [doc?.pricingSnapshotJson]);

  // Status timeline events (must be before early returns)
  const timelineEvents = useMemo(() => {
    if (!doc) return [];
    const events = [{ label: 'Created', date: doc.createdAt, complete: true }];
    if (doc.sentAt) {
      events.push({ label: 'Sent', date: doc.sentAt, complete: true });
    }
    if (doc.kind === 'invoice' && doc.paidAt) {
      events.push({ label: 'Paid', date: doc.paidAt, complete: true });
    } else if (doc.kind === 'quote' && doc.acceptedAt) {
      events.push({ label: 'Accepted', date: doc.acceptedAt, complete: true });
    }
    return events;
  }, [doc]);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <LoadingState />
      </View>
    );
  }

  if (!doc) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl }}>
        <Text variant="body" color={colors.textSecondary}>
          {t('documents.notFound')}
        </Text>
      </View>
    );
  }

  const kindLabel =
    doc.kind === 'invoice'
      ? t('documents.kindInvoice')
      : doc.kind === 'quote'
        ? t('documents.kindQuote')
        : t('documents.kindReport');

  const status = effectiveStatus({
    kind: doc.kind as any,
    status: doc.status,
    dueDate: doc.dueDate,
  });
  const statusLabel = documentStatusLabel(doc.kind as any, status);
  const badgeTone = status === 'paid' || status === 'accepted' ? 'success' : status === 'overdue' ? 'destructive' : 'neutral';

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
          gap: spacing.sm,
        }}
      >
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Text variant="h3" numberOfLines={1} style={{ flex: 1 }}>
              {kindLabel} {doc.number ? `#${doc.number}` : ''}
            </Text>
            <StatusBadge label={statusLabel} tone={badgeTone} />
          </View>
        </View>
        <IconButton name="close" accessibilityLabel={t('common.close')} onPress={onClose} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        {/* Price Lines */}
        {(doc.kind === 'quote' || doc.kind === 'invoice') && pricing && (
          <Card style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm }}>
            <Text variant="bodyMedium" style={{ fontWeight: '600', marginBottom: spacing.xs }}>
              Pricing
            </Text>

            {/* Materials */}
            {priceLines.materials.length > 0 && (
              <View style={{ gap: spacing.xs }}>
                <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '600', textTransform: 'uppercase' }}>
                  Materials
                </Text>
                {priceLines.materials.map((line: any, i: number) => (
                  <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text variant="body" color={colors.textSecondary} style={{ flex: 1 }}>
                      {line.description}
                    </Text>
                    <Text variant="body">{formatPence(line.pence || 0)}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Labour */}
            {priceLines.labour.length > 0 && (
              <View style={{ gap: spacing.xs }}>
                <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '600', textTransform: 'uppercase' }}>
                  Labour
                </Text>
                {priceLines.labour.map((line: any, i: number) => (
                  <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text variant="body" color={colors.textSecondary} style={{ flex: 1 }}>
                      {line.description}
                    </Text>
                    <Text variant="body">{formatPence(line.pence || 0)}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Other */}
            {priceLines.other.length > 0 && (
              <View style={{ gap: spacing.xs }}>
                <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '600', textTransform: 'uppercase' }}>
                  Other
                </Text>
                {priceLines.other.map((line: any, i: number) => (
                  <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text variant="body" color={colors.textSecondary} style={{ flex: 1 }}>
                      {line.description}
                    </Text>
                    <Text variant="body">{formatPence(line.pence || 0)}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Totals */}
            <View
              style={{
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: colors.border,
                marginTop: spacing.xs,
                paddingTop: spacing.sm,
                gap: spacing.xs,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text variant="body" color={colors.textSecondary}>
                  Subtotal
                </Text>
                <Text variant="body">{formatPence(pricing.netPence ?? 0)}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text variant="body" color={colors.textSecondary}>
                  VAT
                </Text>
                <Text variant="body">{formatPence(pricing.vatPence ?? 0)}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text variant="bodyMedium" style={{ fontWeight: '600' }}>
                  Total
                </Text>
                <Text variant="bodyMedium" style={{ fontWeight: '600' }}>
                  {formatPence(pricing.totalPence ?? 0)}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Status Timeline */}
        <Card style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm }}>
          <Text variant="bodyMedium" style={{ fontWeight: '600', marginBottom: spacing.xs }}>
            Status Timeline
          </Text>
          {timelineEvents.map((event, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: event.complete ? colors.accent : colors.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {event.complete && <Ionicons name="checkmark" size={12} color={colors.accentOnAccent} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="body">{event.label}</Text>
                <Text variant="caption" color={colors.textSecondary}>
                  {formatDate(event.date)}
                </Text>
              </View>
            </View>
          ))}
        </Card>

        {/* Actions */}
        <View style={{ gap: spacing.sm }}>
          <Button
            label={t('common.edit')}
            onPress={() => {
              onClose();
              router.push(`/document/${doc.id}`);
            }}
            icon={<Ionicons name="create-outline" size={18} color={colors.textInverse} />}
            fullWidth
          />
          {doc.localPdfUri && (
            <Button
              label={t('common.preview')}
              variant="secondary"
              onPress={() => {
                onClose();
                router.push({ pathname: '/document/preview', params: { id: doc.id } });
              }}
              icon={<Ionicons name="eye-outline" size={18} color={colors.textPrimary} />}
              fullWidth
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  actionButton: {
    alignItems: 'center',
  },
});
