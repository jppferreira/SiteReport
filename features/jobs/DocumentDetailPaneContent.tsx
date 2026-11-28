import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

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
/**
 * Parse amount string (e.g. "10.50") to pence (1050).
 */
function parseAmountToPence(amount: unknown): number {
  const str = typeof amount === 'string' ? amount : String(amount ?? '');
  const cleaned = str.replace(/[£,\s]/g, '');
  if (!cleaned || cleaned === '.' || !/^\d+(\.\d{0,2})?$/.test(cleaned)) return 0;
  const [whole = '0', frac = ''] = cleaned.split('.');
  const pence = Number(whole) * 100 + Number((frac + '00').slice(0, 2));
  return Number.isFinite(pence) ? pence : 0;
}

export function DocumentDetailPaneContent({ documentId, onClose }: DocumentDetailPaneContentProps) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useI18n();
  const [doc, setDoc] = useState<TradeDocument | null>(null);
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const loaded = await documentsRepository.getDocument(documentId);
      setDoc(loaded);
      
      // Load job details for customer info
      if (loaded?.jobId) {
        const { jobsRepository } = await import('@/database');
        const jobData = await jobsRepository.getJob(loaded.jobId);
        setJob(jobData);
      }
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
          paddingLeft: spacing.lg,
          paddingRight: spacing.xs,
          paddingVertical: spacing.md,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
          gap: spacing.sm,
        }}
      >
        <View style={{ flex: 1, gap: 4, minWidth: 0, paddingRight: spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Text variant="h3" numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>
              {kindLabel} {doc.number ? `#${doc.number}` : ''}
            </Text>
            <StatusBadge label={statusLabel} tone={badgeTone} />
          </View>
          {doc.title && (
            <Text variant="body" color={colors.textSecondary} numberOfLines={1}>
              {doc.title}
            </Text>
          )}
        </View>
        <IconButton name="close" accessibilityLabel={t('common.close')} onPress={onClose} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        {/* Customer/Address/Job Card */}
        {job && (
          <Card style={{ backgroundColor: colors.surfaceSunken, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm }}>
            {job.customerName && (
              <View>
                <Text variant="caption" color={colors.textSecondary}>
                  Customer
                </Text>
                <Text variant="body" style={{ marginTop: 2 }}>
                  {job.customerName}
                </Text>
              </View>
            )}
            {job.address && (
              <View>
                <Text variant="caption" color={colors.textSecondary}>
                  Address
                </Text>
                <Text variant="body" style={{ marginTop: 2 }}>
                  {job.address}
                </Text>
              </View>
            )}
            <View>
              <Text variant="caption" color={colors.textSecondary}>
                Job
              </Text>
              <Text variant="body" style={{ marginTop: 2 }}>
                {job.title}
              </Text>
            </View>
          </Card>
        )}

        {/* Send Button */}
        {doc.kind !== 'report' && (
          <Button
            label={doc.kind === 'invoice' ? t('preview.sendInvoice') : t('preview.sendQuote')}
            variant="accent"
            onPress={() => {
              onClose();
              router.push({ pathname: '/document/preview', params: { id: doc.id } });
            }}
            icon={<Ionicons name="send" size={18} color={colors.textInverse} />}
            fullWidth
          />
        )}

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
                    <Text variant="body">{formatPence(parseAmountToPence(line.amount))}</Text>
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
                    <Text variant="body">{formatPence(parseAmountToPence(line.amount))}</Text>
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
                    <Text variant="body">{formatPence(parseAmountToPence(line.amount))}</Text>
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

        {/* Update Status */}
        {doc.kind !== 'report' && (
          <Card style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm }}>
            <Text variant="bodyMedium" style={{ fontWeight: '600', marginBottom: spacing.xs }}>
              Update Status
            </Text>
            <Text variant="caption" color={colors.textSecondary} style={{ marginBottom: spacing.xs }}>
              Tap to change
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
              {doc.kind === 'quote' && (
                <>
                  <Pressable
                    onPress={async () => {
                      console.log('[DetailPane] Mark as sent clicked for', doc.id);
                      try {
                        await documentsRepository.markSent(doc.id);
                        console.log('[DetailPane] Mark sent successful, reloading');
                        await load();
                      } catch (error) {
                        console.error('[DetailPane] Mark sent failed:', error);
                      }
                    }}
                    style={[
                      {
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.sm,
                        borderRadius: radius.pill,
                        borderWidth: 1,
                      },
                      status === 'sent'
                        ? { backgroundColor: colors.accentSoft, borderColor: colors.accent }
                        : { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <Text variant="caption" color={status === 'sent' ? colors.accent : colors.textSecondary}>
                      Sent
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={async () => {
                      console.log('[DetailPane] Mark as accepted clicked for', doc.id);
                      try {
                        await documentsRepository.markAccepted(doc.id);
                        console.log('[DetailPane] Mark accepted successful, reloading');
                        await load();
                      } catch (error) {
                        console.error('[DetailPane] Mark accepted failed:', error);
                      }
                    }}
                    style={[
                      {
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.sm,
                        borderRadius: radius.pill,
                        borderWidth: 1,
                      },
                      status === 'accepted'
                        ? { backgroundColor: colors.accentSoft, borderColor: colors.accent }
                        : { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <Text variant="caption" color={status === 'accepted' ? colors.accent : colors.textSecondary}>
                      Accepted
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={async () => {
                      console.log('[DetailPane] Mark as declined clicked for', doc.id);
                      try {
                        await documentsRepository.markDeclined(doc.id);
                        console.log('[DetailPane] Mark declined successful, reloading');
                        await load();
                      } catch (error) {
                        console.error('[DetailPane] Mark declined failed:', error);
                      }
                    }}
                    style={[
                      {
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.sm,
                        borderRadius: radius.pill,
                        borderWidth: 1,
                      },
                      status === 'declined'
                        ? { backgroundColor: colors.accentSoft, borderColor: colors.accent }
                        : { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <Text variant="caption" color={status === 'declined' ? colors.accent : colors.textSecondary}>
                      Declined
                    </Text>
                  </Pressable>
                </>
              )}
              {doc.kind === 'invoice' && (
                <>
                  <Pressable
                    onPress={async () => {
                      console.log('[DetailPane] Mark as sent clicked for invoice', doc.id);
                      try {
                        await documentsRepository.markSent(doc.id);
                        console.log('[DetailPane] Mark sent successful, reloading');
                        await load();
                      } catch (error) {
                        console.error('[DetailPane] Mark sent failed:', error);
                      }
                    }}
                    style={[
                      {
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.sm,
                        borderRadius: radius.pill,
                        borderWidth: 1,
                      },
                      status === 'sent'
                        ? { backgroundColor: colors.accentSoft, borderColor: colors.accent }
                        : { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <Text variant="caption" color={status === 'sent' ? colors.accent : colors.textSecondary}>
                      Sent
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={async () => {
                      console.log('[DetailPane] Mark as paid clicked for invoice', doc.id);
                      try {
                        await documentsRepository.markPaid(doc.id);
                        console.log('[DetailPane] Mark paid successful, reloading');
                        await load();
                      } catch (error) {
                        console.error('[DetailPane] Mark paid failed:', error);
                      }
                    }}
                    style={[
                      {
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.sm,
                        borderRadius: radius.pill,
                        borderWidth: 1,
                      },
                      status === 'paid'
                        ? { backgroundColor: colors.accentSoft, borderColor: colors.accent }
                        : { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <Text variant="caption" color={status === 'paid' ? colors.accent : colors.textSecondary}>
                      Paid
                    </Text>
                  </Pressable>
                </>
              )}
            </View>
          </Card>
        )}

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
