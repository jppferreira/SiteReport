import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Platform, ScrollView } from 'react-native';

import { NavigationHeader, Screen, SettingRow } from '@/components';
import { SettingsGroup } from '@/features/settings/SettingsGroup';
import { useI18n } from '@/i18n/useI18n';
import { useTheme } from '@/theme';

export default function AboutScreen() {
  const { spacing } = useTheme();
  const { t } = useI18n();

  const version = Constants.expoConfig?.version ?? '1.0.0';
  const build =
    Constants.nativeBuildVersion ??
    Platform.select({
      ios: Constants.expoConfig?.ios?.buildNumber,
      android: Constants.expoConfig?.android?.versionCode?.toString(),
      default: '1',
    }) ??
    '1';

  return (
    <Screen>
      <NavigationHeader title={t('settings.about')} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }}>
        <SettingsGroup title={t('about.appInfo')}>
          <SettingRow
            label={t('about.version')}
            value={`${version} (${build})`}
          />
          <SettingRow
            label={t('about.developer')}
            value="Trade Report"
          />
        </SettingsGroup>
      </ScrollView>
    </Screen>
  );
}
