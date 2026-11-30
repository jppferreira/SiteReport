import React, { useEffect, useState } from 'react';
import { AppState, Platform, StyleSheet, View } from 'react-native';

import { Button, Modal, Text } from '@/components';
import { jobsRepository } from '@/database';
import { useTabletBreakpoint } from '@/hooks/useTabletBreakpoint';
import { useI18n } from '@/i18n/useI18n';
import { ICLOUD_BACKUP_FILE_NAME, runIcloudAutoBackup, shouldShowIcloudTip } from '@/services/backup/icloudAutoBackup';
import { getPreferences, hasCompletedOnboarding, savePreferences } from '@/services/preferencesService';
import { useTheme } from '@/theme';

/** iOS-only: schedules iCloud auto-backup and shows the one-time Drive tip. */
export function IcloudAutoBackupHost() {
  const { colors, radius, spacing, shadows } = useTheme();
  const { t } = useI18n();
  const { isTablet } = useTabletBreakpoint();
  const [tipVisible, setTipVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'ios') return;

    let active = true;
    Promise.all([getPreferences(), hasCompletedOnboarding(), jobsRepository.listJobs()])
      .then(([preferences, onboardingComplete, jobs]) => {
        if (!active) return;
        const hasJobs = jobs.length > 0;
        if (
          onboardingComplete &&
          hasJobs &&
          shouldShowIcloudTip({ seen: preferences.icloudBackupTipSeen, platform: Platform.OS })
        ) {
          setTipVisible(true);
        }
      })
      .catch(() => {
        // Silently skip tip on error
      });

    const backup = () => {
      void runIcloudAutoBackup('schedule');
    };
    backup();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') backup();
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  if (Platform.OS !== 'ios') return null;

  const dismissTip = () => {
    setTipVisible(false);
    void savePreferences({ icloudBackupTipSeen: true });
  };

  return (
    <Modal visible={tipVisible} onRequestClose={dismissTip}>
      <View
        accessibilityViewIsModal
        accessibilityRole="alert"
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
            padding: spacing.xl,
            maxWidth: isTablet ? 560 : undefined,
            alignSelf: 'center',
          },
          shadows.overlay,
        ]}
      >
        <Text variant="h3">{t('backup.icloudTipTitle')}</Text>
        <Text variant="body" color={colors.textSecondary} style={{ marginTop: spacing.sm }}>
          {t('backup.icloudTipBody', { fileName: ICLOUD_BACKUP_FILE_NAME })}
        </Text>
        <Button label={t('common.ok')} onPress={dismissTip} style={{ marginTop: spacing.lg }} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
});
