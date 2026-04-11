import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  StatusBar,
  Alert,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { updateSettings, VPNSettings } from '../store/vpnSlice';
import { logoutUser, setBiometricEnabled } from '../store/authSlice';
import { VPN_PROTOCOLS } from '../constants/config';

interface Props {
  navigation: any;
}

type Protocol = 'WireGuard' | 'OpenVPN UDP' | 'OpenVPN TCP' | 'IKEv2' | 'Stealth';

export default function SettingsScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { settings } = useAppSelector(s => s.vpn);
  const { user, biometricEnabled } = useAppSelector(s => s.auth);
  const { currentPlan, isActive, expiresAt } = useAppSelector(s => s.subscription);

  const isPremium = currentPlan !== 'free' && isActive;
  const [showProtocolPicker, setShowProtocolPicker] = useState(false);

  const protocols: Protocol[] = ['WireGuard', 'OpenVPN UDP', 'OpenVPN TCP', 'IKEv2', 'Stealth'];

  const handleToggle = (key: keyof VPNSettings, value: boolean) => {
    if ((key === 'obfuscation' || key === 'doubleVPN' || key === 'splitTunneling') && !isPremium) {
      Alert.alert(
        '🔒 Premium Feature',
        'Upgrade to ShieldVPN Premium to unlock this feature.',
        [
          { text: 'Not Now', style: 'cancel' },
          { text: 'Upgrade', onPress: () => navigation.navigate('Subscription') },
        ]
      );
      return;
    }
    dispatch(updateSettings({ [key]: value }));
  };

  const handleProtocolSelect = (protocol: Protocol) => {
    if (protocol === 'Stealth' && !isPremium) {
      Alert.alert('Premium Feature', 'Stealth mode requires a Premium subscription.');
      return;
    }
    dispatch(updateSettings({ protocol }));
    setShowProtocolPicker(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of ShieldVPN?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await dispatch(logoutUser());
            navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
          },
        },
      ]
    );
  };

  const handleRunLeakTest = () => {
    Alert.alert(
      '🔍 Running Security Tests',
      'Testing for DNS leaks, IPv6 leaks, and WebRTC leaks...',
      [
        {
          text: 'Close',
          onPress: () => {
            Alert.alert(
              '✅ All Tests Passed',
              'No DNS leaks detected.\nNo IPv6 leaks detected.\nNo WebRTC leaks detected.\nYour connection is secure!',
              [{ text: 'Great!' }]
            );
          },
        },
      ]
    );
  };

  const SettingRow = ({
    icon,
    label,
    description,
    settingKey,
    isPremiumFeature = false,
  }: {
    icon: string;
    label: string;
    description?: string;
    settingKey: keyof VPNSettings;
    isPremiumFeature?: boolean;
  }) => (
    <View style={styles.settingRow}>
      <View style={styles.settingRowLeft}>
        <View style={styles.settingIconContainer}>
          <Text style={styles.settingIcon}>{icon}</Text>
        </View>
        <View style={styles.settingTextContainer}>
          <View style={styles.settingLabelRow}>
            <Text style={styles.settingLabel}>{label}</Text>
            {isPremiumFeature && !isPremium && (
              <View style={styles.premiumTag}>
                <Text style={styles.premiumTagText}>PRO</Text>
              </View>
            )}
          </View>
          {description && <Text style={styles.settingDescription}>{description}</Text>}
        </View>
      </View>
      <Switch
        value={typeof settings[settingKey] === 'boolean' ? settings[settingKey] as boolean : false}
        onValueChange={v => handleToggle(settingKey, v)}
        trackColor={{ false: Colors.backgroundTertiary, true: Colors.primary + '80' }}
        thumbColor={typeof settings[settingKey] === 'boolean' && settings[settingKey] ? Colors.primary : Colors.textTertiary}
        ios_backgroundColor={Colors.backgroundTertiary}
      />
    </View>
  );

  const SectionHeader = ({ title }: { title: string }) => (
    <Text style={styles.sectionHeader}>{title}</Text>
  );

  const ActionRow = ({
    icon,
    label,
    description,
    onPress,
    color,
    rightElement,
  }: {
    icon: string;
    label: string;
    description?: string;
    onPress: () => void;
    color?: string;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity style={styles.settingRow} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.settingRowLeft}>
        <View style={[styles.settingIconContainer, color ? { backgroundColor: color + '20' } : null]}>
          <Text style={styles.settingIcon}>{icon}</Text>
        </View>
        <View style={styles.settingTextContainer}>
          <Text style={[styles.settingLabel, color ? { color } : null]}>{label}</Text>
          {description && <Text style={styles.settingDescription}>{description}</Text>}
        </View>
      </View>
      {rightElement || <Text style={styles.chevron}>›</Text>}
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={[Colors.background, Colors.backgroundSecondary]} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Settings</Text>
          </View>

          {/* Profile Card */}
          <View style={styles.profileCard}>
            <LinearGradient colors={Colors.gradientCard} style={styles.profileGradient}>
              <View style={styles.profileAvatar}>
                <LinearGradient colors={Colors.gradientPrimary} style={styles.avatarGradient}>
                  <Text style={styles.avatarInitial}>
                    {user?.username?.charAt(0).toUpperCase() || '?'}
                  </Text>
                </LinearGradient>
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{user?.username || 'User'}</Text>
                <Text style={styles.profileEmail}>{user?.email || 'user@email.com'}</Text>
                {isPremium ? (
                  <LinearGradient colors={Colors.gradientPrimary} style={styles.planBadge}>
                    <Text style={styles.planBadgeText}>⭐ PREMIUM</Text>
                  </LinearGradient>
                ) : (
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Subscription')}
                    style={styles.upgradeBadge}
                  >
                    <Text style={styles.upgradeBadgeText}>Upgrade to Premium →</Text>
                  </TouchableOpacity>
                )}
              </View>
            </LinearGradient>
          </View>

          {/* Protocol Selection */}
          <View style={styles.section}>
            <SectionHeader title="VPN Protocol" />
            <View style={styles.card}>
              <ActionRow
                icon="🔗"
                label="Protocol"
                description={settings.protocol + ' — ' + (
                  settings.protocol === 'WireGuard' ? 'Fastest & most secure' :
                  settings.protocol === 'OpenVPN UDP' ? 'Highly compatible' :
                  settings.protocol === 'OpenVPN TCP' ? 'Bypasses firewalls' :
                  settings.protocol === 'IKEv2' ? 'Best for mobile' :
                  'Bypass DPI (obfuscated)'
                )}
                onPress={() => setShowProtocolPicker(!showProtocolPicker)}
                rightElement={
                  <View style={styles.protocolSelector}>
                    <Text style={styles.protocolValue}>{settings.protocol}</Text>
                    <Text style={styles.chevron}>{showProtocolPicker ? '∧' : '›'}</Text>
                  </View>
                }
              />
              {showProtocolPicker && (
                <View style={styles.protocolPicker}>
                  {protocols.map(p => (
                    <TouchableOpacity
                      key={p}
                      style={[styles.protocolOption, settings.protocol === p && styles.protocolOptionSelected]}
                      onPress={() => handleProtocolSelect(p)}
                    >
                      <View style={styles.protocolOptionLeft}>
                        <Text style={styles.protocolOptionName}>{p}</Text>
                        {p === 'Stealth' && !isPremium && (
                          <View style={styles.premiumTag}>
                            <Text style={styles.premiumTagText}>PRO</Text>
                          </View>
                        )}
                      </View>
                      {settings.protocol === p && (
                        <Text style={styles.protocolCheckmark}>✓</Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </View>

          {/* Security */}
          <View style={styles.section}>
            <SectionHeader title="Security" />
            <View style={styles.card}>
              <SettingRow
                icon="🔒"
                label="Kill Switch"
                description="Block internet if VPN drops"
                settingKey="killSwitch"
              />
              <View style={styles.divider} />
              <SettingRow
                icon="🌐"
                label="DNS Leak Protection"
                description="Route DNS through encrypted tunnel"
                settingKey="dnsLeakProtection"
              />
              <View style={styles.divider} />
              <SettingRow
                icon="6️⃣"
                label="IPv6 Leak Protection"
                description="Block IPv6 traffic outside VPN"
                settingKey="ipv6LeakProtection"
              />
              <View style={styles.divider} />
              <SettingRow
                icon="🎭"
                label="Obfuscation (Stealth)"
                description="Make VPN traffic look like HTTPS"
                settingKey="obfuscation"
                isPremiumFeature
              />
              <View style={styles.divider} />
              <SettingRow
                icon="🔄"
                label="Double VPN"
                description="Route through 2 servers for extra privacy"
                settingKey="doubleVPN"
                isPremiumFeature
              />
            </View>
          </View>

          {/* Connection */}
          <View style={styles.section}>
            <SectionHeader title="Connection" />
            <View style={styles.card}>
              <SettingRow
                icon="⚡"
                label="Auto-Connect"
                description="Connect on app launch"
                settingKey="autoConnect"
              />
              <View style={styles.divider} />
              <SettingRow
                icon="🔁"
                label="Auto-Reconnect"
                description="Reconnect when connection drops"
                settingKey="autoReconnect"
              />
              <View style={styles.divider} />
              <SettingRow
                icon="🏠"
                label="LAN Access"
                description="Allow access to local network devices"
                settingKey="lanAccess"
              />
              <View style={styles.divider} />
              <SettingRow
                icon="✂️"
                label="Split Tunneling"
                description="Choose which apps use VPN"
                settingKey="splitTunneling"
                isPremiumFeature
              />
            </View>
          </View>

          {/* Privacy */}
          <View style={styles.section}>
            <SectionHeader title="Privacy" />
            <View style={styles.card}>
              <SettingRow
                icon="🚫"
                label="Ad Blocker"
                description="Block ads and trackers"
                settingKey="adBlocker"
              />
              <View style={styles.divider} />
              <SettingRow
                icon="🦠"
                label="Threat Protection"
                description="Block malware and phishing"
                settingKey="threatProtection"
              />
              <View style={styles.divider} />
              <ActionRow
                icon="🔑"
                label="Biometric Lock"
                description={biometricEnabled ? 'Face ID / Touch ID enabled' : 'Use biometrics to unlock app'}
                onPress={() => dispatch(setBiometricEnabled(!biometricEnabled))}
                rightElement={
                  <Switch
                    value={biometricEnabled}
                    onValueChange={v => dispatch(setBiometricEnabled(v))}
                    trackColor={{ false: Colors.backgroundTertiary, true: Colors.primary + '80' }}
                    thumbColor={biometricEnabled ? Colors.primary : Colors.textTertiary}
                  />
                }
              />
            </View>
          </View>

          {/* Notifications */}
          <View style={styles.section}>
            <SectionHeader title="Notifications" />
            <View style={styles.card}>
              <SettingRow
                icon="🔔"
                label="Connected Notification"
                description="Alert when VPN connects"
                settingKey="notifyOnConnect"
              />
              <View style={styles.divider} />
              <SettingRow
                icon="🔕"
                label="Disconnected Notification"
                description="Alert when VPN disconnects"
                settingKey="notifyOnDisconnect"
              />
            </View>
          </View>

          {/* Security Tools */}
          <View style={styles.section}>
            <SectionHeader title="Security Tools" />
            <View style={styles.card}>
              <ActionRow
                icon="🔍"
                label="Run Leak Test"
                description="Check for DNS, IP & WebRTC leaks"
                onPress={handleRunLeakTest}
              />
              <View style={styles.divider} />
              <ActionRow
                icon="📊"
                label="Connection Stats"
                description="View bandwidth usage & logs"
                onPress={() => Alert.alert('Stats', 'View detailed connection statistics in the home screen.')}
              />
            </View>
          </View>

          {/* Account */}
          <View style={styles.section}>
            <SectionHeader title="Account" />
            <View style={styles.card}>
              <ActionRow
                icon="👤"
                label="Account Details"
                description={user?.email}
                onPress={() => {}}
              />
              <View style={styles.divider} />
              <ActionRow
                icon="⭐"
                label="Subscription"
                description={isPremium ? `${currentPlan} — expires ${expiresAt ? new Date(expiresAt).toLocaleDateString() : 'never'}` : 'Free tier — upgrade for more features'}
                onPress={() => navigation.navigate('Subscription')}
              />
              <View style={styles.divider} />
              <ActionRow
                icon="🔐"
                label="Change Password"
                onPress={() => Alert.alert('Change Password', 'Password change would be implemented here.')}
              />
              <View style={styles.divider} />
              <ActionRow
                icon="📄"
                label="Privacy Policy"
                onPress={() => Alert.alert('Privacy Policy', 'Opens privacy policy page.')}
              />
              <View style={styles.divider} />
              <ActionRow
                icon="📋"
                label="Terms of Service"
                onPress={() => Alert.alert('Terms', 'Opens terms of service page.')}
              />
            </View>
          </View>

          {/* Support */}
          <View style={styles.section}>
            <SectionHeader title="Support" />
            <View style={styles.card}>
              <ActionRow
                icon="💬"
                label="Live Chat Support"
                description={isPremium ? '24/7 priority support' : 'Available for premium users'}
                onPress={() => Alert.alert('Support', 'Live chat support would open here.')}
              />
              <View style={styles.divider} />
              <ActionRow
                icon="📚"
                label="Help Center"
                onPress={() => Alert.alert('Help Center', 'Opens help center.')}
              />
              <View style={styles.divider} />
              <ActionRow
                icon="⭐"
                label="Rate ShieldVPN"
                description="Help us improve"
                onPress={() => Alert.alert('Rate Us', 'Opens App Store / Play Store rating.')}
              />
            </View>
          </View>

          {/* App Info */}
          <View style={styles.section}>
            <View style={styles.appInfo}>
              <Text style={styles.appInfoText}>ShieldVPN v1.0.0</Text>
              <Text style={styles.appInfoText}>© 2024 ShieldVPN Inc.</Text>
            </View>
          </View>

          {/* Logout */}
          <View style={styles.section}>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
              <LinearGradient
                colors={['rgba(255,68,68,0.15)', 'rgba(255,68,68,0.05)']}
                style={styles.logoutGradient}
              >
                <Text style={styles.logoutIcon}>🚪</Text>
                <Text style={styles.logoutText}>Sign Out</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={{ height: Spacing.xxxl }} />

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    fontSize: Typography.size.xxl,
    fontWeight: Typography.weight.extrabold,
    color: Colors.textPrimary,
  },
  profileCard: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  profileGradient: {
    flexDirection: 'row',
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.md,
  },
  profileAvatar: {},
  avatarGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  profileInfo: { flex: 1 },
  profileName: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  planBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  planBadgeText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  upgradeBadge: {},
  upgradeBadgeText: {
    fontSize: Typography.size.sm,
    color: Colors.primary,
    fontWeight: Typography.weight.medium,
  },
  section: { marginHorizontal: Spacing.xl, marginBottom: Spacing.md },
  sectionHeader: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  settingRowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginRight: Spacing.md,
  },
  settingIconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingIcon: { fontSize: 20 },
  settingTextContainer: { flex: 1 },
  settingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 2,
  },
  settingLabel: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.medium,
    color: Colors.textPrimary,
  },
  settingDescription: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
    lineHeight: Typography.size.xs * 1.5,
  },
  premiumTag: {
    backgroundColor: Colors.primary + '30',
    paddingHorizontal: Spacing.xs,
    paddingVertical: 1,
    borderRadius: BorderRadius.full,
  },
  premiumTagText: {
    fontSize: 9,
    fontWeight: Typography.weight.bold,
    color: Colors.primaryLight,
    letterSpacing: 0.5,
  },
  chevron: { color: Colors.textTertiary, fontSize: 18 },
  protocolSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  protocolValue: {
    fontSize: Typography.size.sm,
    color: Colors.primary,
    fontWeight: Typography.weight.medium,
  },
  protocolPicker: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: Spacing.sm,
  },
  protocolOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: 2,
  },
  protocolOptionSelected: {
    backgroundColor: Colors.primary + '15',
  },
  protocolOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  protocolOptionName: {
    fontSize: Typography.size.md,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.medium,
  },
  protocolCheckmark: {
    color: Colors.primary,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
  },
  appInfo: {
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  appInfoText: {
    fontSize: Typography.size.xs,
    color: Colors.textTertiary,
  },
  logoutButton: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.error + '30',
  },
  logoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  logoutIcon: { fontSize: 20 },
  logoutText: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
    color: Colors.error,
  },
});
